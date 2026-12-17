
import mongoose from "mongoose";

const sourceSchema = new mongoose.Schema(
    {
        id: String,
        title: String,
        url: String,
        publisher: String,
        excerpt: String,
        retrievedAt: Date
    },
    { _id: false }
);

const findingSchema = new mongoose.Schema(
    {
        agent: String,
        claim: String,
        rationale: String,

        sourceUrls: [String],

        evidenceStatus: {
            type: String,
            enum: [
                "supported",
                "contradicted",
                "insufficient"
            ],
            default: "insufficient"
        }
    },
    { _id: false }
);

const projectSchema = new mongoose.Schema(
    {
        owner: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true,
            index: true
        },

        name: {
            type: String,
            required: true,
            trim: true,
            maxlength: 100
        },

        description: {
            type: String,
            required: true,
            maxlength: 2000
        },

        problem: {
            type: String,
            required: true,
            maxlength: 1500
        },

        solution: {
            type: String,
            required: true,
            maxlength: 1500
        },

        industry: {
            type: String,
            required: true
        },

        audience: {
            type: String,
            required: true,
            maxlength: 1000
        },

        geography: {
            type: String,
            required: true,
            maxlength: 200
        },

        businessModel: {
            type: String,
            default: "Undecided"
        },

        assumptions: {
            type: [String],
            default: []
        },

        researchDepth: {
            type: String,
            enum: ["quick", "standard", "deep"],
            default: "standard"
        },

        agents: {
            type: [String],
            enum: [
                "market",
                "competitor",
                "customer",
                "critic",
                "evidence"
            ]
        },

        researchQuestion: {
            type: String,
            default: "",
            maxlength: 1000
        },

        status: {
            type: String,
            enum: [
                "draft",
                "researching",
                "review",
                "completed",
                "failed"
            ],
            default: "draft"
        },

        findings: {
            type: [findingSchema],
            default: []
        },

        sources: {
            type: [sourceSchema],
            default: []
        },

        humanReview: {
            decision: {
                type: String,
                enum: [
                    "pending",
                    "approved",
                    "challenged",
                    "revision_requested"
                ],
                default: "pending"
            },

            feedback: {
                type: String,
                default: ""
            },

            reviewedAt: Date
        },

        report: {
            type: mongoose.Schema.Types.Mixed,
            default: null
        }
    },
    {
        timestamps: true
    }
);

projectSchema.index({
    owner: 1,
    updatedAt: -1
});

projectSchema.set("toJSON", {
    transform: function (doc, ret) {
        ret.id = ret._id.toString();

        delete ret._id;
        delete ret.__v;
        delete ret.owner;

        return ret;
    }
});

export default mongoose.model(
    "Project",
    projectSchema
);
