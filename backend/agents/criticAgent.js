
import {
    generateStructured
} from "../services/llmService.js";

import {
    getProjectContext,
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
                            summary: value.summary,
                            findings: value.findings,
                            risks: value.risks
                        }
                    ])
            ),

            sources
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
                    )
            })
        ),

        findings: sanitizeFindings(
            result.findings,
            sources,
            "critic"
        )
    };
}
