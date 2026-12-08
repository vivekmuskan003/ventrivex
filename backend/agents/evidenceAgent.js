
import {
    generateStructured
} from "../services/llmService.js";

import {
    BASE_SYSTEM_PROMPT,
    EVIDENCE_PROMPT
} from "../prompts/agentPrompts.js";

import {
    evidenceSchema
} from "../validators/agentValidator.js";

export default async function evidenceAgent(
    runId,
    findings,
    sources
) {
    if (!findings.length) {
        return {
            summary: "No findings available to assess.",
            findings: [],
            limitations: [
                "Research did not produce findings."
            ]
        };
    }

    const result = await generateStructured({
        system:
            BASE_SYSTEM_PROMPT +
            "\n" +
            EVIDENCE_PROMPT,

        prompt: JSON.stringify({
            findings,
            sources
        }),

        schema: evidenceSchema,
        runId,
        agent: "evidence"
    });

    const sourceMap = new Map(
        sources.map(source => [
            source.id,
            source
        ])
    );

    const assessmentMap = new Map(
        result.assessments.map(
            assessment => [
                assessment.findingId,
                assessment
            ]
        )
    );

    const verifiedFindings = findings.map(
        finding => {
            const assessment =
                assessmentMap.get(finding.id);

            const sourceIds = [
                ...new Set(
                    assessment?.sourceIds || []
                )
            ].filter(
                id =>
                    sourceMap.has(id) &&
                    finding.sourceIds.includes(id)
            );

            const evidenceStatus =
                sourceIds.length > 0
                    ? assessment.verdict
                    : "insufficient";

            return {
                ...finding,

                evidenceStatus,

                verificationReason:
                    assessment?.reason ||
                    "No valid assessment was returned.",

                sourceIds,

                sourceUrls: sourceIds.map(
                    id => sourceMap.get(id).url
                )
            };
        }
    );

    return {
        summary: result.summary,
        findings: verifiedFindings,
        limitations: result.limitations
    };
}
