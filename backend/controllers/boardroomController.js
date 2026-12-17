import { randomUUID } from "node:crypto";
import Project from "../models/Project.js";
import ResearchRun from "../models/ResearchRun.js";
import BoardroomSession from "../models/BoardroomSession.js";
import { env } from "../config/env.js";
import asyncHandler from "../utils/asyncHandler.js";
import AppError from "../utils/AppError.js";
import {
    boardroomInterventionSchema,
    boardroomStartSchema
} from "../validators/boardroomValidator.js";
import {
    executeBoardroom,
    executeBoardroomFollowUp
} from "../services/boardroomService.js";

async function getOwnedProject(projectId, userId) {
    const project = await Project.findOne({
        _id: projectId,
        owner: userId
    });

    if (!project) {
        throw new AppError("Project not found.", 404);
    }

    return project;
}

async function getOwnedSession(sessionId, userId) {
    const session = await BoardroomSession.findOne({
        _id: sessionId,
        owner: userId
    });

    if (!session) {
        throw new AppError("Boardroom session not found.", 404);
    }

    return session;
}

function validateInput(schema, body, message) {
    const parsed = schema.safeParse(body);

    if (!parsed.success) {
        throw new AppError(message, 400);
    }

    return parsed.data;
}

function emitInterventionUpdate(intervention) {
    return {
        $push: {
            interventions: {
                $each: [intervention],
                $slice: -50
            },
            events: {
                $each: [{
                    status: "awaiting_founder",
                    message: "Founder input recorded."
                }],
                $slice: -50
            }
        }
    };
}

export const startBoardroom = asyncHandler(
    async (req, res) => {
        if (!env.ENABLE_BOARDROOM) {
            throw new AppError(
                "AI Boardroom is currently unavailable.",
                404
            );
        }

        const data = validateInput(
            boardroomStartSchema,
            req.body,
            "Invalid Boardroom start request."
        );

        const project = await getOwnedProject(
            req.params.id,
            req.user._id
        );

        const run = await ResearchRun.findOne({
            _id: data.runId,
            project: project._id,
            owner: req.user._id,
            status: "review"
        });

        if (!run || project.status !== "review") {
            throw new AppError(
                "Complete research before starting AI Boardroom.",
                409
            );
        }

        const existing = await BoardroomSession.findOne({
            project: project._id,
            run: run._id,
            owner: req.user._id
        }).sort({ createdAt: -1 });

        if (existing && existing.status !== "failed") {
            if (
                ["queued", "running", "awaiting_founder"]
                    .includes(existing.status)
            ) {
                return res.status(
                    existing.status === "awaiting_founder"
                        ? 200
                        : 202
                ).json({
                    success: true,
                    sessionId: existing._id,
                    status: existing.status
                });
            }

            throw new AppError(
                "A Boardroom session already exists for this research run.",
                409
            );
        }

        let session;

        try {
            session = await BoardroomSession.create({
                project: project._id,
                run: run._id,
                owner: req.user._id,
                status: "queued",
                active: true,
                maxLLMCalls: env.MAX_BOARDROOM_LLM_CALLS,
                maxFollowUps: env.MAX_BOARDROOM_FOLLOW_UPS,
                events: [{
                    status: "queued",
                    message: "Boardroom session queued."
                }]
            });
        } catch (error) {
            if (error.code !== 11000) {
                throw error;
            }

            const active = await BoardroomSession.findOne({
                project: project._id,
                run: run._id,
                owner: req.user._id,
                active: true
            });

            if (!active) {
                throw error;
            }

            return res.status(202).json({
                success: true,
                sessionId: active._id,
                status: active.status
            });
        }

        executeBoardroom(session._id).catch(() => {
            console.error(
                "Unexpected Boardroom execution error."
            );
        });

        res.status(202).json({
            success: true,
            sessionId: session._id,
            status: "queued"
        });
    }
);

export const getLatestBoardroom = asyncHandler(
    async (req, res) => {
        const project = await getOwnedProject(
            req.params.id,
            req.user._id
        );

        const filter = {
            project: project._id,
            owner: req.user._id
        };

        if (req.query.runId) {
            filter.run = req.query.runId;
        }

        const session = await BoardroomSession.findOne(filter)
            .sort({ createdAt: -1 })
            .select("-owner -__v")
            .lean();

        res.json({
            success: true,
            session: session || null
        });
    }
);

export const getBoardroomSession = asyncHandler(
    async (req, res) => {
        const session = await BoardroomSession.findOne({
            _id: req.params.sessionId,
            owner: req.user._id
        }).select("-owner -__v");

        if (!session) {
            throw new AppError(
                "Boardroom session not found.",
                404
            );
        }

        res.json({
            success: true,
            session: session.toJSON()
        });
    }
);

export const addBoardroomIntervention = asyncHandler(
    async (req, res) => {
        const data = validateInput(
            boardroomInterventionSchema,
            req.body,
            "Invalid founder intervention."
        );

        const session = await getOwnedSession(
            req.params.sessionId,
            req.user._id
        );

        if (session.status !== "awaiting_founder") {
            throw new AppError(
                "This Boardroom session is not accepting interventions.",
                409
            );
        }

        if (
            data.targetArgumentId &&
            !session.arguments.some(
                item => item.argumentId === data.targetArgumentId
            )
        ) {
            throw new AppError(
                "Invalid Boardroom argument identifier.",
                400
            );
        }

        const intervention = {
            id: randomUUID(),
            action: data.action,
            text: data.text,
            targetArgumentId: data.targetArgumentId
        };

        const saved = await BoardroomSession.updateOne(
            {
                _id: session._id,
                owner: req.user._id,
                status: "awaiting_founder"
            },
            emitInterventionUpdate(intervention)
        );

        if (!saved.matchedCount) {
            throw new AppError(
                "Boardroom session changed before founder input was saved.",
                409
            );
        }

        res.status(201).json({
            success: true,
            intervention
        });
    }
);

export const followUpBoardroom = asyncHandler(
    async (req, res) => {
        const data = validateInput(
            boardroomInterventionSchema,
            {
                ...req.body,
                action: req.body?.action || "ask"
            },
            "Invalid Boardroom follow-up."
        );

        const session = await getOwnedSession(
            req.params.sessionId,
            req.user._id
        );

        if (session.status !== "awaiting_founder") {
            throw new AppError(
                "This Boardroom session is not accepting follow-ups.",
                409
            );
        }

        if (
            data.targetArgumentId &&
            !session.arguments.some(
                item => item.argumentId === data.targetArgumentId
            )
        ) {
            throw new AppError(
                "Invalid Boardroom argument identifier.",
                400
            );
        }

        const intervention = {
            id: randomUUID(),
            action: "follow_up",
            text: data.text,
            targetArgumentId: data.targetArgumentId,
            responseStatus: "pending"
        };

        const updated = await BoardroomSession.findOneAndUpdate(
            {
                _id: session._id,
                owner: req.user._id,
                status: "awaiting_founder",
                followUpCalls: {
                    $lt: session.maxFollowUps
                },
                llmCalls: {
                    $lt: session.maxLLMCalls
                }
            },
            {
                $inc: { followUpCalls: 1 },
                $set: { status: "answering_follow_up" },
                ...emitInterventionUpdate(intervention)
            },
            { returnDocument: "after" }
        );

        if (!updated) {
            const latest = await getOwnedSession(
                session._id,
                req.user._id
            );

            if (latest.status !== "awaiting_founder") {
                throw new AppError(
                    "This Boardroom session is not accepting follow-ups.",
                    409
                );
            }

            throw new AppError(
                "The Boardroom AI-call or follow-up limit has been reached.",
                429
            );
        }

        executeBoardroomFollowUp(
            session._id,
            intervention.id
        ).catch(() => {
            console.error(
                "Unexpected Boardroom follow-up error."
            );
        });

        res.status(202).json({
            success: true,
            intervention,
            status: "answering_follow_up"
        });
    }
);

export const endBoardroom = asyncHandler(
    async (req, res) => {
        const session = await getOwnedSession(
            req.params.sessionId,
            req.user._id
        );

        if (session.status !== "awaiting_founder") {
            throw new AppError(
                "This Boardroom session cannot be ended.",
                409
            );
        }

        const endedAt = new Date();
        const saved = await BoardroomSession.updateOne(
            {
                _id: session._id,
                owner: req.user._id,
                status: "awaiting_founder"
            },
            {
                $set: {
                    status: "completed",
                    active: false,
                    endedAt
                },
                $push: {
                    interventions: {
                        $each: [{
                            id: randomUUID(),
                            action: "end",
                            text: "Founder ended the Boardroom session.",
                            createdAt: endedAt
                        }],
                        $slice: -50
                    },
                    events: {
                        $each: [{
                            status: "completed",
                            message: "Founder ended the Boardroom session.",
                            timestamp: endedAt
                        }],
                        $slice: -50
                    }
                }
            }
        );

        if (!saved.matchedCount) {
            throw new AppError(
                "Boardroom session changed before it could be ended.",
                409
            );
        }

        res.json({
            success: true,
            status: "completed",
            endedAt
        });
    }
);
