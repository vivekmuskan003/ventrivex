
import {
    runResearchAgent
} from "../services/agentService.js";

import {
    CUSTOMER_PROMPT
} from "../prompts/agentPrompts.js";

export default async function customerAgent(
    project,
    runId
) {
    const {
        audience,
        problem,
        industry,
        geography
    } = project;

    const queries = [
        `${audience} ${problem} ${geography}`,

        `${audience} ${industry} customer complaints challenges`,

        `${audience} ${industry} willingness to pay survey`
    ];

    return runResearchAgent({
        project,
        runId,
        agent: "customer",
        queries,
        instructions: CUSTOMER_PROMPT
    });
}
