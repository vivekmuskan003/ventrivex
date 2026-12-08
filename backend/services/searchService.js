
import axios from "axios";

import { createHash } from "node:crypto";

import { env } from "../config/env.js";
import ResearchRun from "../models/ResearchRun.js";

function createSourceId(url) {
    return "SRC-" + createHash("sha256")
        .update(url)
        .digest("hex")
        .slice(0, 16);
}

function normalizeURL(value) {
    try {
        const url = new URL(value);

        if (!["http:", "https:"].includes(
            url.protocol
        )) {
            return null;
        }

        if (url.username || url.password) {
            return null;
        }

        url.hash = "";

        return url.toString();

    } catch {
        return null;
    }
}

export async function searchWeb(query, runId) {
    const reserved =
        await ResearchRun.findOneAndUpdate(
            {
                _id: runId,
                active: true,
                searchCalls: {
                    $lt: env.MAX_SEARCH_CALLS_PER_RUN
                }
            },
            {
                $inc: { searchCalls: 1 }
            }
        );

    if (!reserved) {
        throw new Error(
            "Research search call limit reached."
        );
    }

    const started = Date.now();

    try {
        const response = await axios.post(
            "https://api.tavily.com/search",
            {
                query: query.slice(0, 400),

                search_depth: "basic",

                max_results: env.SEARCH_MAX_RESULTS,

                include_answer: false,

                include_raw_content: false,

                include_images: false
            },
            {
                headers: {
                    Authorization:
                        `Bearer ${env.TAVILY_API_KEY}`,

                    "Content-Type":
                        "application/json"
                },

                timeout: env.SEARCH_TIMEOUT_MS
            }
        );

        const sources = (
            response.data.results || []
        ).flatMap(result => {
            const url = normalizeURL(result.url);

            if (!url) return [];

            return [{
                id: createSourceId(url),

                title: String(
                    result.title || "Untitled"
                ).slice(0, 300),

                url,

                publisher: new URL(url).hostname,

                excerpt: String(
                    result.content || ""
                ).slice(0, 2500),

                retrievedAt:
                    new Date().toISOString()
            }];
        });

        await ResearchRun.updateOne(
            { _id: runId },
            {
                $push: {
                    searchLogs: {
                        provider: "tavily",
                        searchDepth: "basic",
                        status: "success",
                        resultCount: sources.length,
                        durationMs: Date.now() - started,
                        timestamp: new Date()
                    }
                }
            }
        );

        return sources;

    } catch (error) {
        await ResearchRun.updateOne(
            { _id: runId },
            {
                $push: {
                    searchLogs: {
                        provider: "tavily",
                        status: "failed",
                        durationMs: Date.now() - started,
                        timestamp: new Date()
                    }
                }
            }
        );

        throw new Error("Web evidence retrieval failed.");
    }
}

export function deduplicateSources(sources) {
    return [
        ...new Map(
            sources.map(source => [
                source.id,
                source
            ])
        ).values()
    ];
}
