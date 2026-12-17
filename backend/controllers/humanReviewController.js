
import { z } from "zod";

import Project from "../models/Project.js";
import ResearchRun from "../models/ResearchRun.js";
import HumanReview from "../models/HumanReview.js";
import BoardroomSession from "../models/BoardroomSession.js";

import AppError from "../utils/AppError.js";
import asyncHandler from "../utils/asyncHandler.js";

import {
    buildCriticalAnalysis
} from "../services/criticalThinkingService.js";

import {
    generateValidationReport
} from "../services/reportService.js";

const reviewSchema = z.object({
    runId: z.string().min(1),

    decisions: z.array(
        z.object({
            findingId: z.string().min(1),

            decision: z.enum([
                "accept",
                "challenge",
                "reject"
            ]),

            reasoning: z.string()
                .trim()
                .max(3000)
                .default("")
        })
    ).min(1),

    founderNotes: z.string()
        .trim()
        .max(5000)
        .default(""),

    founderDecision: z.enum([
        "proceed",
        "validate-further",
        "pivot",
        "pause"
    ]),

    acknowledged: z.literal(true)
});

async function getOwnedProject(projectId, userId) {
    const project = await Project.findOne({
        _id: projectId,
        owner: userId
    });

    if (!project) {
        throw new AppError(
            "Project not found.",
            404
        );
    }

    return project;
}

async function getLatestRun(projectId, userId) {
    return ResearchRun.findOne({
        project: projectId,
        owner: userId
    }).sort({
        createdAt: -1,
        _id: -1
    });
}

async function getBoardroomSnapshot(project, run, userId) {
    const session = await BoardroomSession.findOne({
        project: project._id,
        run: run._id,
        owner: userId
    }).sort({ createdAt: -1 });

    if (!session || session.status === "failed") {
        return null;
    }

    if (
        session.status === "queued" ||
        session.status === "running" ||
        session.status === "answering_follow_up" ||
        session.status === "awaiting_founder"
    ) {
        throw new AppError(
            "End the active AI Boardroom session before finalizing human review.",
            409
        );
    }

    if (session.status !== "completed") {
        return null;
    }

    return {
        sessionId: String(session._id),
        disclaimer: session.disclaimer,
        arguments: session.arguments,
        challenges: session.challenges,
        adjudication: session.adjudication,
        interventions: session.interventions
    };
}

export const getReview = asyncHandler(
    async (req, res) => {
        const project = await getOwnedProject(
            req.params.id,
            req.user._id
        );

        const run = await getLatestRun(
            project._id,
            req.user._id
        );

        if (!run) {
            throw new AppError(
                "No research run found.",
                404
            );
        }

        const existingReview = await HumanReview.findOne({
            project: project._id,
            run: run._id,
            owner: req.user._id
        });

        if (existingReview) {
            return res.json({
                success: true,
                finalized: true,
                review: existingReview
            });
        }

        if (run.status !== "review") {
            throw new AppError(
                "Complete the research before human review.",
                409
            );
        }

        const analysis = buildCriticalAnalysis(
            project,
            run
        );
        const boardroom = await BoardroomSession.findOne({
            project: project._id,
            run: run._id,
            owner: req.user._id
        }).sort({ createdAt: -1 }).select(
            "status disclaimer"
        );

        res.json({
            success: true,
            finalized: false,

            projectId: String(project._id),

            projectName: project.name,

            runId: String(run._id),

            analysis,
            boardroom: boardroom || null
        });
    }
);

export const finalizeReview = asyncHandler(
    async (req, res) => {
        const parsed = reviewSchema.safeParse(
            req.body
        );

        if (!parsed.success) {
            return res.status(400).json({
                success: false,

                message: "Invalid review data.",

                errors: parsed.error.issues
            });
        }

        const data = parsed.data;

        const project = await getOwnedProject(
            req.params.id,
            req.user._id
        );

        const run = await getLatestRun(
            project._id,
            req.user._id
        );

        if (!run ||
            String(run._id) !== data.runId) {
            throw new AppError(
                "Research has changed. Reload the review page.",
                409
            );
        }

        const existingReview = await HumanReview.findOne({
            project: project._id,
            run: run._id,
            owner: req.user._id
        });

        if (existingReview) {
            throw new AppError(
                "This research run has already been reviewed.",
                409
            );
        }

        if (run.status !== "review") {
            throw new AppError(
                "Research is not ready for review.",
                409
            );
        }

        const analysis = buildCriticalAnalysis(
            project,
            run
        );
        const boardroomSnapshot = await getBoardroomSnapshot(
            project,
            run,
            req.user._id
        );

        const findings = analysis.findings;

        if (!findings.length) {
            throw new AppError(
                "No research findings are available.",
                409
            );
        }

        const expectedIds = new Set(
            findings.map(
                finding => String(finding.id)
            )
        );

        if (
            expectedIds.size !== findings.length ||
            findings.some(
                finding => finding.id == null
            )
        ) {
            throw new AppError(
                "Research contains invalid finding identifiers.",
                409
            );
        }

        const submittedIds = new Set(
            data.decisions.map(
                item => item.findingId
            )
        );

        if (
            submittedIds.size !== data.decisions.length ||
            submittedIds.size !== expectedIds.size
        ) {
            throw new AppError(
                "Every finding must be reviewed exactly once.",
                400
            );
        }

        for (const item of data.decisions) {
            if (!expectedIds.has(item.findingId)) {
                throw new AppError(
                    "Invalid finding identifier.",
                    400
                );
            }

            if (
                item.decision !== "accept" &&
                item.reasoning.length < 10
            ) {
                throw new AppError(
                    "Challenged or rejected findings require at least 10 characters of reasoning.",
                    400
                );
            }
        }

        const decisions = data.decisions.map(
            item => ({
                ...item,
                reviewedAt: new Date()
            })
        );

        const report = generateValidationReport({
            project,
            run,
            analysis,
            decisions,

            founderNotes: data.founderNotes,

            founderDecision: data.founderDecision,
            boardroom: boardroomSnapshot
        });

        let review;

        try {
            review = await HumanReview.create({
                project: project._id,

                run: run._id,

                owner: req.user._id,

                decisions,

                founderNotes: data.founderNotes,

                founderDecision: data.founderDecision,

                acknowledged: true,

                researchSnapshot: analysis,

                report,

                finalizedAt: new Date()
            });
        } catch (error) {
            if (error.code === 11000) {
                throw new AppError(
                    "This research run has already been finalized.",
                    409
                );
            }

            throw error;
        }

        res.status(201).json({
            success: true,

            message: "Human review completed.",

            reviewId: review._id,

            report
        });
    }
);

export const getReport = asyncHandler(
    async (req, res) => {
        const project = await getOwnedProject(
            req.params.id,
            req.user._id
        );

        const run = await getLatestRun(
            project._id,
            req.user._id
        );

        if (!run) {
            throw new AppError(
                "No research run found.",
                404
            );
        }

        const review = await HumanReview.findOne({
            project: project._id,

            run: run._id,

            owner: req.user._id,

            acknowledged: true
        });

        if (!review) {
            throw new AppError(
                "Report locked. Complete the human judgment checkpoint first.",
                403
            );
        }

        res.json({
            success: true,

            report: review.report,

            finalizedAt: review.finalizedAt
        });
    }
);
