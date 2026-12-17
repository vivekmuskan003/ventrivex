
import {
    generateStructured
} from "../services/llmService.js";

import {
    compactSources
} from "../services/agentService.js";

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

    const sourceMap = new Map(
        sources.map(source => [
            source.id,
            source
        ])
    );

    const assessments = [];
    const limitations = [];
    const verifiableFindings = findings.filter(
        finding =>
            finding.sourceIds?.some(
                sourceId => sourceMap.has(sourceId)
            )
    );

    if (verifiableFindings.length < findings.length) {
        limitations.push(
            `${findings.length - verifiableFindings.length} finding(s) had no valid cited sources and are marked insufficient.`
        );
    }

    for (let index = 0; index < verifiableFindings.length; index += 3) {
        const batch = verifiableFindings.slice(
            index,
            index + 3
        );

        try {
            const result = await generateStructured({
                system:
                    BASE_SYSTEM_PROMPT +
                    "\n" +
                    EVIDENCE_PROMPT,

                prompt: JSON.stringify({
                    findings: batch.map(finding => ({
                        id: finding.id,
                        claim: finding.claim,
                        sourceIds: finding.sourceIds
                    })),

                    sources: compactSources(
                        sources.filter(source =>
                            batch.some(finding =>
                                finding.sourceIds.includes(source.id)
                            )
                        )
                    )
                }),

                schema: evidenceSchema,
                runId,
                agent: "evidence"
            });

            assessments.push(...result.assessments);
            limitations.push(...result.limitations);

        } catch (error) {
            console.warn(
                "Evidence verification batch failed:",
                error.name
            );

            limitations.push(
                `Evidence verification could not be completed for ${batch.length} finding(s); they are marked insufficient.`
            );
        }
    }

    const assessmentMap = new Map(
        assessments.map(assessment => [
            assessment.findingId,
            assessment
        ])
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
        summary: "Evidence assessment completed.",
        findings: verifiedFindings,
        limitations
    };
}
