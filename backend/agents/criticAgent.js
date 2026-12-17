
import {
    generateStructured
} from "../services/llmService.js";

import {
    getProjectContext,
    compactSources,
    sanitizeFindings
} from "../services/agentService.js";

import {
    BASE_SYSTEM_PROMPT,
    CRITIC_PROMPT
} from "../prompts/agentPrompts.js";

import {
    criticSchema
} from "../validators/agentValidator.js";

export default async function criticAgent(
    project,
    runId,
    researchResults,
    sources
) {
    const result = await generateStructured({
        system:
            BASE_SYSTEM_PROMPT +
            "\n" +
            CRITIC_PROMPT,

        prompt: JSON.stringify({
            project: getProjectContext(project),

            researchResults: Object.fromEntries(
                Object.entries(researchResults)
                    .map(([key, value]) => [
                        key,
                        {
                            summary: value.summary.slice(0, 1000),

                            findings: value.findings.map(
                                finding => ({
                                    id: finding.id,
                                    claim: finding.claim,
                                    rationale:
                                        finding.rationale.slice(0, 500),
                                    sourceIds: finding.sourceIds
                                })
                            ),

                            risks: value.risks.slice(0, 3)
                        }
                    ])
            ),

            sources: compactSources(
                sources.slice(0, 5)
            )
        }),

        schema: criticSchema,
        runId,
        agent: "critic"
    });

    const allowed = new Set(
        sources.map(source => source.id)
    );

    return {
        ...result,

        challenges: result.challenges.map(
            challenge => ({
                ...challenge,

                sourceIds:
                    challenge.sourceIds.filter(
                        id => allowed.has(id)
                    ).slice(0, 3)
            })
        ),

        findings: sanitizeFindings(
            result.findings,
            sources,
            "critic"
        )
    };
}
