import { z } from "zod";

const perspectiveValues = [
    "opportunity",
    "researcher",
    "operator",
    "customer",
    "risk"
];

const perspectiveAliases = new Map([
    ["research quality", "researcher"],
    ["operations", "operator"],
    ["customer impact", "customer"]
]);

const perspectiveSchema = z.preprocess(value => {
    if (typeof value !== "string") {
        return value;
    }

    return perspectiveAliases.get(value.trim().toLowerCase())
        ?? value;
}, z.enum(perspectiveValues));

const shortText = z.string().trim().min(1).max(700);
const idList = z.array(z.string().trim().min(1).max(100)).max(12);
const textList = z.array(shortText).max(5);

const argumentSchema = z.object({
    argumentId: z.string().trim().min(1).max(100),
    perspective: perspectiveSchema,
    position: shortText,
    rationale: shortText,
    findingIds: idList,
    sourceIds: idList,
    assumptions: textList,
    uncertainties: textList,
    questions: textList
}).strict();

const challengeSchema = z.object({
    targetArgumentId: z.string().trim().min(1).max(100),
    perspective: perspectiveSchema,
    reason: shortText,
    findingIds: idList,
    sourceIds: idList,
    missingInformation: shortText,
    suggestedResolution: shortText
}).strict();

export const boardroomOpeningSchema = z.object({
    arguments: z.array(argumentSchema).length(5),
    challenges: z.array(challengeSchema).max(12)
}).strict().refine(
    result => new Set(
        result.arguments.map(item => item.perspective)
    ).size === 5,
    "Each boardroom perspective must appear exactly once."
);

const unresolvedDisagreementSchema = z.object({
    argumentIds: z.array(
        z.string().trim().min(1).max(100)
    ).min(2).max(5),
    summary: shortText,
    additionalEvidenceNeeded: shortText
}).strict();

export const boardroomAdjudicationSchema = z.object({
    supportedArgumentIds: idList,
    contradictedArgumentIds: idList,
    insufficientArgumentIds: idList,
    unresolvedDisagreements: z.array(
        unresolvedDisagreementSchema
    ).max(5),
    criticalEvidenceGaps: textList,
    recommendedExperiments: textList,
    founderQuestions: textList,
    limitations: textList
}).strict();

export const boardroomFollowUpSchema = z.object({
    response: z.string().trim().min(1).max(2000),
    findingIds: idList,
    sourceIds: idList,
    limitations: textList
}).strict();

export const boardroomInterventionSchema = z.object({
    action: z.enum([
        "challenge",
        "ask",
        "clarify",
        "request_research"
    ]),
    text: z.string().trim().min(1).max(2000),
    targetArgumentId: z.string().trim().max(100).optional()
}).strict();

export const boardroomStartSchema = z.object({
    runId: z.string().trim().min(1).max(100),
    consent: z.literal(true)
}).strict();
