
import { z } from "zod";

export const findingSchema = z.object({
    claim: z.string().min(1).max(1500),

    rationale: z.string().min(1).max(2000),

    sourceIds: z.array(
        z.string()
    ).max(8)
});

const criticalQuestionSchema = z.preprocess(
    normalizeTextValue,
    z.string().trim().min(1).max(1000)
);

function normalizeTextValue(value) {
    if (typeof value === "string") return value;

    if (
        !value ||
        typeof value !== "object" ||
        Array.isArray(value)
    ) {
        return value;
    }

    for (const key of [
        "description",
        "question",
        "text",
        "title",
        "name",
        "content"
    ]) {
        if (typeof value[key] === "string") {
            return value[key];
        }
    }

    const text = Object.values(value)
        .filter(item => typeof item === "string")
        .join(" - ");

    return text || value;
}

const textListSchema = z.array(
    z.preprocess(
        normalizeTextValue,
        z.string().trim().min(1).max(1000)
    )
);

export const researchAgentSchema = z.object({
    summary: z.string().max(3000).default(""),

    findings: z.array(
        findingSchema
    ).max(5).default([]),

    opportunities: textListSchema.max(6).default([]),

    risks: textListSchema.max(6).default([]),

    unansweredQuestions: textListSchema.max(6).default([])
});

export const criticSchema = z.object({
    summary: z.string().max(3000).default(""),

    challenges: z.array(
        z.object({
            assumption: z.string(),

            challenge: z.string(),

            severity: z.enum([
                "low",
                "medium",
                "high"
            ]),

            sourceIds: z.array(
                z.string()
            ).max(8),

            validationExperiment: z.string()
        })
    ).max(4).default([]),

    findings: z.array(
        findingSchema
    ).max(3).default([]),

    criticalQuestions: z.array(
        criticalQuestionSchema
    ).max(5).default([])
});

export const evidenceSchema = z.object({
    summary: z.string().max(3000),

    assessments: z.array(
        z.object({
            findingId: z.string(),

            verdict: z.enum([
                "supported",
                "contradicted",
                "insufficient"
            ]),

            reason: z.string(),

            sourceIds: z.array(
                z.string()
            ).max(8)
        })
    ).max(40),

    limitations: z.array(
        z.string()
    ).max(10)
});
