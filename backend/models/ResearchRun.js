
import mongoose from "mongoose";

const eventSchema = new mongoose.Schema({
    agent: String,
    status: String,
    message: String,

    timestamp: {
        type: Date,
        default: Date.now
    }
}, { _id: false });

const usageSchema = new mongoose.Schema({
    provider: String,
    model: String,
    agent: String,
    status: String,

    inputTokens: {
        type: Number,
        default: null
    },

    outputTokens: {
        type: Number,
        default: null
    },

    totalTokens: {
        type: Number,
        default: null
    },

    durationMs: Number,

    timestamp: {
        type: Date,
        default: Date.now
    }
}, { _id: false });

const researchRunSchema = new mongoose.Schema({
    project: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Project",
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
            "review",
            "failed"
        ],
        default: "queued"
    },

    active: {
        type: Boolean,
        default: true
    },

    progress: {
        type: Number,
        default: 0
    },

    currentAgent: String,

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

    searchCalls: {
        type: Number,
        default: 0
    },

    searchLogs: {
        type: [mongoose.Schema.Types.Mixed],
        default: []
    },

    agentResults: {
        type: mongoose.Schema.Types.Mixed,
        default: {}
    },

    warnings: {
        type: [String],
        default: []
    },

    error: String,

    startedAt: Date,
    finishedAt: Date,
    durationMs: Number

}, { timestamps: true });

researchRunSchema.index({
    project: 1,
    createdAt: -1
});

researchRunSchema.index(
    { project: 1 },
    {
        unique: true,
        partialFilterExpression: {
            active: true
        }
    }
);

export default mongoose.model(
    "ResearchRun",
    researchRunSchema
);
