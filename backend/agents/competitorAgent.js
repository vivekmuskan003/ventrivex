
import {
    runResearchAgent
} from "../services/agentService.js";

import {
    COMPETITOR_PROMPT
} from "../prompts/agentPrompts.js";

export default async function competitorAgent(
    project,
    runId
) {
    const {
        industry,
        solution,
        audience,
        geography
    } = project;

    const queries = [
        `${solution} existing platforms ${geography}`,

        `${industry} solutions for ${audience} competitors`,

        `${solution} alternatives pricing ${geography}`
    ];

    return runResearchAgent({
        project,
        runId,
        agent: "competitor",
        queries,
        instructions: COMPETITOR_PROMPT
    });
}
