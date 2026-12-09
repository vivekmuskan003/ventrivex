
import mongoose from "mongoose";

import Project from "../models/Project.js";
import ResearchRun from "../models/ResearchRun.js";
import HumanReview from "../models/HumanReview.js";

import asyncHandler from "../utils/asyncHandler.js";
import AppError from "../utils/AppError.js";

export const getWorkspace = asyncHandler(
    async (req, res) => {
        const owner = req.user._id;

        const [
            totalProjects,
            totalRuns,
            activeRuns,
            totalReports,
            recentProjects
        ] = await Promise.all([
            Project.countDocuments({ owner }),

            ResearchRun.countDocuments({ owner }),

            ResearchRun.countDocuments({
                owner,
                status: {
                    $in: ["queued", "running"]
                }
            }),

            HumanReview.countDocuments({
                owner,
                acknowledged: true
            }),

            Project.find({ owner })
                .sort({ updatedAt: -1 })
                .limit(6)
                .lean()
        ]);

        res.json({
            success: true,

            statistics: {
                totalProjects,
                totalRuns,
                activeRuns,
                totalReports
            },

            recentProjects
        });
    }
);

export const getResearchHistory = asyncHandler(
    async (req, res) => {
        const owner = req.user._id;

        const filter = { owner };

        if (req.query.projectId) {
            if (!mongoose.isValidObjectId(
                req.query.projectId
            )) {
                throw new AppError(
                    "Invalid project identifier.",
                    400
                );
            }

            const project = await Project.findOne({
                _id: req.query.projectId,
                owner
            });

            if (!project) {
                throw new AppError(
                    "Project not found.",
                    404
                );
            }

            filter.project = project._id;
        }

        const runs = await ResearchRun.find(filter)
            .select(
                "project status createdAt updatedAt completedAt usage"
            )
            .populate({
                path: "project",
                select: "name industry",
                match: { owner }
            })
            .sort({ createdAt: -1 })
            .limit(100)
            .lean();

        const reviews = await HumanReview.find({
            owner,
            acknowledged: true,
            run: {
                $in: runs.map(run => run._id)
            }
        })
            .select("run")
            .lean();

        const reviewedRuns = new Set(
            reviews.map(review => String(review.run))
        );

        res.json({
            success: true,

            runs: runs
                .filter(run => run.project)
                .map(run => ({
                    ...run,

                    humanReviewed: reviewedRuns.has(
                        String(run._id)
                    )
                }))
        });
    }
);

export const getReports = asyncHandler(
    async (req, res) => {
        const reviews = await HumanReview.find({
            owner: req.user._id,
            acknowledged: true
        })
            .select(
                "project run founderDecision finalizedAt report.title report.executiveSummary"
            )
            .populate({
                path: "project",
                select: "name industry",
                match: {
                    owner: req.user._id
                }
            })
            .sort({ finalizedAt: -1 })
            .limit(100)
            .lean();

        res.json({
            success: true,

            reports: reviews.filter(
                review => review.project
            )
        });
    }
);

export const getArchivedReport = asyncHandler(
    async (req, res) => {
        if (!mongoose.isValidObjectId(req.params.id)) {
            throw new AppError(
                "Invalid report identifier.",
                400
            );
        }

        const review = await HumanReview.findOne({
            _id: req.params.id,
            owner: req.user._id,
            acknowledged: true
        });

        if (!review) {
            throw new AppError(
                "Report not found.",
                404
            );
        }

        const project = await Project.exists({
            _id: review.project,
            owner: req.user._id
        });

        if (!project) {
            throw new AppError(
                "Project not found.",
                404
            );
        }

        res.json({
            success: true,
            report: review.report
        });
    }
);
