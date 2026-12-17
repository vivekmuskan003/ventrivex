
import Groq from "groq-sdk";
import { GoogleGenAI } from "@google/genai";

import { env } from "../config/env.js";
import ResearchRun from "../models/ResearchRun.js";
import { retry } from "../utils/retry.js";

const groq = env.GROQ_API_KEY
    ? new Groq({
        apiKey: env.GROQ_API_KEY,
        timeout: env.AI_TIMEOUT_MS,
        maxRetries: 0
    })
    : null;

const gemini = env.GEMINI_API_KEY
    ? new GoogleGenAI({
        apiKey: env.GEMINI_API_KEY,
        httpOptions: {
            timeout: env.AI_TIMEOUT_MS
        }
    })
    : null;

const groqReasoningModels = new Set([
    "openai/gpt-oss-20b",
    "openai/gpt-oss-120b",
    "qwen/qwen3.8-27b",
    "meta-models/muse-spark-open"
]);

function getModel(provider) {
    return provider === "groq"
        ? env.GROQ_MODEL
        : env.GEMINI_MODEL;
}

function isConfigured(provider) {
    return provider === "groq"
        ? Boolean(groq && env.GROQ_MODEL)
        : Boolean(gemini && env.GEMINI_MODEL);
}

async function reserveCall(runId, budget) {
    if (budget) {
        await budget.reserveCall();
        return;
    }

    const run = await ResearchRun.findOneAndUpdate(
        {
            _id: runId,
            active: true,
            llmCalls: {
                $lt: env.MAX_LLM_CALLS_PER_RUN
            }
        },
        {
            $inc: { llmCalls: 1 }
        }
    );

    if (!run) {
        const error = new Error(
            "Research AI call limit reached."
        );

        error.budgetExceeded = true;
        throw error;
    }
}

async function logUsage(runId, data, budget) {
    if (budget) {
        await budget.recordUsage(data);
        return;
    }

    await ResearchRun.updateOne(
        { _id: runId },
        {
            $push: {
                usage: {
                    ...data,
                    timestamp: new Date()
                }
            }
        }
    );
}

async function callGroq(system, prompt) {
    const isReasoningModel = groqReasoningModels.has(
        env.GROQ_MODEL
    );
    const messages = isReasoningModel
        ? [{
            role: "user",
            content: `${system.trim()}\n\n${prompt.trim()}`
        }]
        : [
            {
                role: "system",
                content: system
            },
            {
                role: "user",
                content: prompt
            }
        ];

    const response =
        await groq.chat.completions.create({
            model: env.GROQ_MODEL,

            messages,

            temperature: env.AI_TEMPERATURE,
            max_completion_tokens: env.AI_MAX_TOKENS,

            response_format: {
                type: "json_object"
            },

            ...(isReasoningModel
                ? {
                    reasoning_effort: "low",
                    reasoning_format: "hidden"
                }
                : {})
        });

    return {
        text: response.choices[0]?.message?.content,

        inputTokens:
            response.usage?.prompt_tokens ?? null,

        outputTokens:
            response.usage?.completion_tokens ?? null,

        totalTokens:
            response.usage?.total_tokens ?? null
    };
}

async function callGemini(system, prompt) {
    const response =
        await gemini.models.generateContent({
            model: env.GEMINI_MODEL,

            contents: prompt,

            config: {
                systemInstruction: system,

                temperature: env.AI_TEMPERATURE,

                maxOutputTokens: env.AI_MAX_TOKENS,

                responseMimeType: "application/json"
            }
        });

    return {
        text: response.text,

        inputTokens:
            response.usageMetadata?.promptTokenCount
            ?? null,

        outputTokens:
            response.usageMetadata?.candidatesTokenCount
            ?? null,

        totalTokens:
            response.usageMetadata?.totalTokenCount
            ?? null
    };
}

function parseJSON(text) {
    if (!text) {
        throw new Error("Empty AI response.");
    }

    const cleaned = text
        .trim()
        .replace(/^```(?:json)?\s*/i, "")
        .replace(/\s*```$/, "");

    return JSON.parse(cleaned);
}

export async function generateStructured({
    system,
    prompt,
    schema,
    runId,
    agent,
    budget
}) {
    const providers = [
        ...new Set([
            env.PRIMARY_AI_PROVIDER,
            env.FALLBACK_AI_PROVIDER
        ])
    ];

    for (const provider of providers) {
        if (!isConfigured(provider)) {
            continue;
        }

        try {
            return await retry(async () => {
                await reserveCall(runId, budget);

                const started = Date.now();

                let response;
                let result;

                try {
                    response = provider === "groq"
                        ? await callGroq(system, prompt)
                        : await callGemini(system, prompt);

                    result = schema.parse(
                        parseJSON(response.text)
                    );

                } catch (error) {
                    await logUsage(runId, {
                        provider,
                        model: getModel(provider),
                        agent,
                        status: "failed",
                        inputTokens:
                            response?.inputTokens ?? null,
                        outputTokens:
                            response?.outputTokens ?? null,
                        totalTokens:
                            response?.totalTokens ?? null,
                        durationMs: Date.now() - started
                    }, budget);

                    throw error;
                }

                await logUsage(runId, {
                    provider,
                    model: getModel(provider),
                    agent,
                    status: "success",
                    inputTokens: response.inputTokens,
                    outputTokens: response.outputTokens,
                    totalTokens: response.totalTokens,
                    durationMs: Date.now() - started
                }, budget);

                return result;

            }, env.AI_MAX_RETRIES);

        } catch (error) {
            if (error.budgetExceeded) {
                throw error;
            }

            console.warn(
                `${provider} failed for ${agent}:`,
                error.name,
                error.message
            );
        }
    }

    throw new Error(
        "No configured AI provider returned a valid response."
    );
}
