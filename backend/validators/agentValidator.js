
import { z } from "zod";

export const findingSchema = z.object({
    claim: z.string().min(1).max(1500),

    rationale: z.string().min(1).max(2000),

    sourceIds: z.array(
        z.string()
    ).max(8),

    evidenceStatus: z.enum([
        "supported",
        "contradicted",
        "insufficient"
    ])
});

export const researchAgentSchema = z.object({
    summary: z.string().max(3000),

    findings: z.array(
        findingSchema
    ).max(8),

    opportunities: z.array(
        z.string()
    ).max(6),

    risks: z.array(
        z.string()
    ).max(6),

    unansweredQuestions: z.array(
        z.string()
    ).max(6)
});

export const criticSchema = z.object({
    summary: z.string().max(3000),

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
    ).max(10),

    findings: z.array(
        findingSchema
    ).max(8),

    criticalQuestions: z.array(
        z.string()
    ).max(10)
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
