import mongoose from "mongoose";

const argumentSchema = new mongoose.Schema({
    argumentId: {
        type: String,
        required: true
    },
    perspective: {
        type: String,
        enum: [
            "opportunity",
            "researcher",
            "operator",
            "customer",
            "risk"
        ],
        required: true
    },
    position: {
        type: String,
        required: true,
        maxlength: 700
    },
    rationale: {
        type: String,
        required: true,
        maxlength: 700
    },
    findingIds: {
        type: [String],
        default: []
    },
    sourceIds: {
        type: [String],
        default: []
    },
    assumptions: {
        type: [String],
        default: []
    },
    uncertainties: {
        type: [String],
        default: []
    },
    questions: {
        type: [String],
        default: []
    }
}, { _id: false });

const challengeSchema = new mongoose.Schema({
    id: {
        type: String,
        required: true
    },
    targetArgumentId: {
        type: String,
        required: true
    },
    perspective: {
        type: String,
        enum: [
            "opportunity",
            "researcher",
            "operator",
            "customer",
            "risk"
        ],
        required: true
    },
    reason: {
        type: String,
        required: true,
        maxlength: 700
    },
    findingIds: {
        type: [String],
        default: []
    },
    sourceIds: {
        type: [String],
        default: []
    },
    missingInformation: {
        type: String,
        required: true,
        maxlength: 700
    },
    suggestedResolution: {
        type: String,
        required: true,
        maxlength: 700
    }
}, { _id: false });

const disagreementSchema = new mongoose.Schema({
    argumentIds: {
        type: [String],
        default: []
    },
    summary: {
        type: String,
        required: true,
        maxlength: 700
    },
    additionalEvidenceNeeded: {
        type: String,
        required: true,
        maxlength: 700
    }
}, { _id: false });

const adjudicationSchema = new mongoose.Schema({
    supportedArgumentIds: {
        type: [String],
        default: []
    },
    contradictedArgumentIds: {
        type: [String],
        default: []
    },
    insufficientArgumentIds: {
        type: [String],
        default: []
    },
    unresolvedDisagreements: {
        type: [disagreementSchema],
        default: []
    },
    criticalEvidenceGaps: {
        type: [String],
        default: []
    },
    recommendedExperiments: {
        type: [String],
        default: []
    },
    founderQuestions: {
        type: [String],
        default: []
    },
    limitations: {
        type: [String],
        default: []
    }
}, { _id: false });

const interventionSchema = new mongoose.Schema({
    id: {
        type: String,
        required: true
    },
    action: {
        type: String,
        enum: [
            "challenge",
            "ask",
            "clarify",
            "request_research",
            "follow_up",
            "end"
        ],
        required: true
    },
    targetArgumentId: String,
    text: {
        type: String,
        maxlength: 2000
    },
    response: {
        type: String,
        maxlength: 2000
    },
    responseStatus: {
        type: String,
        enum: ["pending", "completed", "failed"]
    },
    responseError: {
        type: String,
        maxlength: 200
    },
    findingIds: {
        type: [String],
        default: []
    },
    sourceIds: {
        type: [String],
        default: []
    },
    createdAt: {
        type: Date,
        default: Date.now
    }
}, { _id: false });

const usageSchema = new mongoose.Schema({
    provider: String,
    model: String,
    agent: String,
    status: String,
    inputTokens: Number,
    outputTokens: Number,
    totalTokens: Number,
    durationMs: Number,
    timestamp: {
        type: Date,
        default: Date.now
    }
}, { _id: false });

const eventSchema = new mongoose.Schema({
    status: String,
    message: {
        type: String,
        maxlength: 200
    },
    timestamp: {
        type: Date,
        default: Date.now
    }
}, { _id: false });

const boardroomSessionSchema = new mongoose.Schema({
    project: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Project",
        required: true
    },
    run: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "ResearchRun",
        required: true
    },
    owner: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true
    },
    status: {
        type: String,
        enum: [
            "queued",
            "running",
            "answering_follow_up",
            "awaiting_founder",
            "completed",
            "failed"
        ],
        default: "queued"
    },
    active: {
        type: Boolean,
        default: true
    },
    arguments: {
        type: [argumentSchema],
        default: []
    },
    challenges: {
        type: [challengeSchema],
        default: []
    },
    adjudication: {
        type: adjudicationSchema,
        default: () => ({})
    },
    interventions: {
        type: [interventionSchema],
        default: []
    },
    events: {
        type: [eventSchema],
        default: []
    },
    usage: {
        type: [usageSchema],
        default: []
    },
    llmCalls: {
        type: Number,
        default: 0
    },
    followUpCalls: {
        type: Number,
        default: 0
    },
    maxLLMCalls: {
        type: Number,
        required: true
    },
    maxFollowUps: {
        type: Number,
        required: true
    },
    invalidReferenceCount: {
        type: Number,
        default: 0
    },
    disclaimer: {
        type: String,
        default: "These are AI-generated analytical perspectives, not independent human experts."
    },
    error: {
        type: String,
        maxlength: 300
    },
    startedAt: Date,
    finishedAt: Date,
    endedAt: Date
}, { timestamps: true });

boardroomSessionSchema.index({
    project: 1,
    run: 1,
    createdAt: -1
});

boardroomSessionSchema.index(
    { project: 1, run: 1 },
    {
        unique: true,
        partialFilterExpression: {
            active: true
        }
    }
);

export default mongoose.model(
    "BoardroomSession",
    boardroomSessionSchema
);
