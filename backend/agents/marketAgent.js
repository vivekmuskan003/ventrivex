
import {
    runResearchAgent
} from "../services/agentService.js";

import {
    MARKET_PROMPT
} from "../prompts/agentPrompts.js";

export default async function marketAgent(
    project,
    runId
) {
    const {
        industry,
        geography,
        audience,
        problem
    } = project;

    const queries = [
        `${industry} market demand trends ${geography}`,

        `${industry} ${audience} market opportunities ${geography}`,

        `${problem} industry barriers ${geography}`
    ];

    return runResearchAgent({
        project,
        runId,
        agent: "market",
        queries,
        instructions: MARKET_PROMPT
    });
}
