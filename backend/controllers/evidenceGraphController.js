import Project from "../models/Project.js";
import ResearchRun from "../models/ResearchRun.js";
import BoardroomSession from "../models/BoardroomSession.js";
import HumanReview from "../models/HumanReview.js";
import { env } from "../config/env.js";
import asyncHandler from "../utils/asyncHandler.js";
import AppError from "../utils/AppError.js";
import {
    buildCriticalAnalysis
} from "../services/criticalThinkingService.js";
import {
    buildEvidenceGraph
} from "../services/evidenceGraphService.js";

export const getEvidenceGraph = asyncHandler(
    async (req, res) => {
        if (!env.ENABLE_EVIDENCE_DNA) {
            throw new AppError(
                "Evidence DNA is currently unavailable.",
                404
            );
        }

        const project = await Project.findOne({
            _id: req.params.id,
            owner: req.user._id
        });

        if (!project) {
            throw new AppError("Project not found.", 404);
        }

        const runFilter = {
            project: project._id,
            owner: req.user._id
        };

        if (req.query.runId) {
            runFilter._id = req.query.runId;
        }

        const run = await ResearchRun.findOne(runFilter)
            .sort({ createdAt: -1 });

        if (!run || run.status !== "review") {
            throw new AppError(
                "Complete AI research before opening Evidence DNA.",
                409
            );
        }

        const [boardroom, humanReview] = await Promise.all([
            BoardroomSession.findOne({
                project: project._id,
                run: run._id,
                owner: req.user._id,
                status: {
                    $in: ["awaiting_founder", "completed"]
                }
            }).sort({ createdAt: -1 }),
            HumanReview.findOne({
                project: project._id,
                run: run._id,
                owner: req.user._id,
                acknowledged: true
            })
        ]);

        const analysis = buildCriticalAnalysis(project, run);
        const graph = buildEvidenceGraph({
            project,
            run,
            analysis,
            boardroom,
            humanReview
        });

        res.json({
            success: true,
            graph
        });
    }
);
