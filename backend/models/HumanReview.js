
import mongoose from "mongoose";

const decisionSchema = new mongoose.Schema({
    findingId: {
        type: String,
        required: true
    },

    decision: {
        type: String,
        enum: ["accept", "challenge", "reject"],
        required: true
    },

    reasoning: {
        type: String,
        trim: true,
        maxlength: 3000,
        default: ""
    },

    reviewedAt: {
        type: Date,
        default: Date.now
    }
}, {
    _id: false
});

const humanReviewSchema = new mongoose.Schema({
    project: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Project",
        required: true,
        index: true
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

    decisions: {
        type: [decisionSchema],
        default: []
    },

    founderNotes: {
        type: String,
        maxlength: 5000,
        default: ""
    },

    founderDecision: {
        type: String,
        enum: [
            "proceed",
            "validate-further",
            "pivot",
            "pause"
        ],
        required: true
    },

    acknowledged: {
        type: Boolean,
        required: true
    },

    researchSnapshot: {
        type: mongoose.Schema.Types.Mixed,
        required: true
    },

    report: {
        type: mongoose.Schema.Types.Mixed,
        required: true
    },

    finalizedAt: {
        type: Date,
        default: Date.now
    }
}, {
    timestamps: true
});

humanReviewSchema.index(
    {
        project: 1,
        run: 1
    },
    {
        unique: true
    }
);

export default mongoose.model(
    "HumanReview",
    humanReviewSchema
);
