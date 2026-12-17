
import Project from "../models/Project.js";
import ResearchRun from "../models/ResearchRun.js";

import AppError from "../utils/AppError.js";
import asyncHandler from "../utils/asyncHandler.js";

import { env } from "../config/env.js";

import {
    executeResearch
} from "../orchestrator/researchOrchestrator.js";

let activeRuns = 0;

export const startResearch = asyncHandler(
    async (req, res) => {
        if (req.body?.consent !== true) {
            throw new AppError(
                "Consent to external AI processing is required.",
                400
            );
        }

        if (
            activeRuns >=
            env.MAX_CONCURRENT_RESEARCH_RUNS
        ) {
            throw new AppError(
                "Research capacity reached. Try again later.",
                429
            );
        }

        activeRuns++;

        let project;
        let run;

        try {
            project = await Project.findOneAndUpdate(
                {
                    _id: req.params.id,
                    owner: req.user._id,

                    status: {
                        $in: ["draft", "failed"]
                    }
                },
                {
                    $set: {
                        status: "researching"
                    }
                },
                {
                    returnDocument: "after"
                }
            );

            if (!project) {
                throw new AppError(
                    "Project unavailable or research already started.",
                    409
                );
            }

            run = await ResearchRun.create({
                project: project._id,
                owner: req.user._id,
                status: "queued",
                progress: 0
            });

        } catch (error) {
            activeRuns--;

            if (project) {
                await Project.updateOne(
                    {
                        _id: project._id,
                        status: "researching"
                    },
                    {
                        $set: { status: "failed" }
                    }
                );
            }

            throw error;
        }

        executeResearch(project, run._id)
            .catch(() => {
                console.error(
                    "Unexpected research execution error."
                );
            })
            .finally(() => {
                activeRuns--;
            });

        res.status(202).json({
            success: true,
            message: "Research started.",
            runId: run._id,
            status: "queued"
        });
    }
);

export const getResearch = asyncHandler(
    async (req, res) => {
        const run = await ResearchRun.findOne({
            project: req.params.id,
            owner: req.user._id
        })
        .sort({ createdAt: -1 })
        .select("-owner -__v");

        if (!run) {
            throw new AppError(
                "No research run found.",
                404
            );
        }

        res.status(200).json({
            success: true,
            run
        });
    }
);

export const getResearchUsage = asyncHandler(
    async (req, res) => {
        const run = await ResearchRun.findOne({
            project: req.params.id,
            owner: req.user._id
        }).sort({ createdAt: -1 });

        if (!run) {
            throw new AppError(
                "Research run not found.",
                404
            );
        }

        const reportedTokens = run.usage.reduce(
            (total, item) =>
                total + (item.totalTokens ?? 0),
            0
        );

        const unknownTokenCalls = run.usage.filter(
            item => item.totalTokens === null
        ).length;

        res.json({
            success: true,

            usage: {
                llmCalls: run.llmCalls,
                searchCalls: run.searchCalls,

                reportedTokens,
                unknownTokenCalls,

                durationMs: run.durationMs,

                providers: [
                    ...new Set(
                        run.usage.map(
                            item => item.provider
                        )
                    )
                ],

                details: run.usage,
                searchDetails: run.searchLogs
            }
        });
    }
);
