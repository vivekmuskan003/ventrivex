
import Project from "../models/Project.js";
import ResearchRun from "../models/ResearchRun.js";

import AppError from "../utils/AppError.js";
import asyncHandler from "../utils/asyncHandler.js";

import {
    buildCriticalAnalysis
} from "../services/criticalThinkingService.js";

export const getCriticalAnalysis = asyncHandler(
    async (req, res) => {
        const project = await Project.findOne({
            _id: req.params.id,
            owner: req.user._id
        });

        if (!project) {
            throw new AppError(
                "Project not found.",
                404
            );
        }

        const run = await ResearchRun.findOne({
            project: project._id,
            owner: req.user._id
        }).sort({ createdAt: -1 });

        if (!run || run.status !== "review") {
            throw new AppError(
                "Complete AI research before opening critical analysis.",
                409
            );
        }

        const analysis = buildCriticalAnalysis(
            project,
            run
        );

        res.status(200).json({
            success: true,
            analysis
        });
    }
);
