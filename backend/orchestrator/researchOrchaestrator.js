
import Project from "../models/Project.js";
import ResearchRun from "../models/ResearchRun.js";

import marketAgent from "../agents/marketAgent.js";
import competitorAgent from "../agents/competitorAgent.js";
import customerAgent from "../agents/customerAgent.js";
import criticAgent from "../agents/criticAgent.js";
import evidenceAgent from "../agents/evidenceAgent.js";

import {
    deduplicateSources
} from "../services/searchService.js";

const researchAgents = {
    market: marketAgent,
    competitor: competitorAgent,
    customer: customerAgent
};

async function emitEvent(
    runId,
    agent,
    status,
    message
) {
    await ResearchRun.updateOne(
        { _id: runId },
        {
            $push: {
                events: {
                    agent,
                    status,
                    message,
                    timestamp: new Date()
                }
            }
        }
    );
}

async function setProgress(runId, progress) {
    await ResearchRun.updateOne(
        { _id: runId },
        {
            $max: { progress }
        }
    );
}

async function saveAgentResult(
    runId,
    agent,
    result
) {
    await ResearchRun.updateOne(
        { _id: runId },
        {
            $set: {
                [`agentResults.${agent}`]: result
            }
        }
    );
}

export async function executeResearch(
    project,
    runId
) {
    const started = Date.now();

    try {
        await ResearchRun.updateOne(
            { _id: runId },
            {
                $set: {
                    status: "running",
                    startedAt: new Date(),
                    progress: 5,
                    currentAgent: "orchestrator"
                }
            }
        );

        await emitEvent(
            runId,
            "orchestrator",
            "completed",
            "Research execution plan prepared."
        );

        const selected = project.agents.filter(
            agent => researchAgents[agent]
        );

        const results = {};
        const warnings = [];

        let completed = 0;

        const tasks = selected.map(
            async agent => {
                try {
                    await emitEvent(
                        runId,
                        agent,
                        "running",
                        "Retrieving and analyzing web evidence."
                    );

                    const result =
                        await researchAgents[agent](
                            project,
                            runId
                        );

                    results[agent] = result;

                    warnings.push(
                        ...(result.warnings || [])
                    );

                    await saveAgentResult(
                        runId,
                        agent,
                        result
                    );

                    await emitEvent(
                        runId,
                        agent,
                        "completed",
                        "Research findings generated."
                    );

                } catch {
                    warnings.push(
                        `${agent} agent failed.`
                    );

                    await emitEvent(
                        runId,
                        agent,
                        "failed",
                        "Unable to complete research."
                    );

                } finally {
                    completed++;

                    await setProgress(
                        runId,
                        5 + Math.round(
                            completed /
                            selected.length * 50
                        )
                    );
                }
            }
        );

        await Promise.all(tasks);

        if (!Object.keys(results).length) {
            throw new Error(
                "All research agents failed."
            );
        }

        const sources = deduplicateSources(
            Object.values(results).flatMap(
                result => result.sources || []
            )
        );

        if (!sources.length) {
            warnings.push(
                "No web sources were retrieved. Findings cannot be treated as verified evidence."
            );
        }

        let findings = Object.values(
            results
        ).flatMap(
            result => result.findings || []
        );

        await ResearchRun.updateOne(
            { _id: runId },
            {
                $set: {
                    currentAgent: "critic"
                }
            }
        );

        await emitEvent(
            runId,
            "critic",
            "running",
            "Challenging startup assumptions."
        );

        const criticism = await criticAgent(
            project,
            runId,
            results,
            sources
        );

        await saveAgentResult(
            runId,
            "critic",
            criticism
        );

        findings.push(...criticism.findings);

        await emitEvent(
            runId,
            "critic",
            "completed",
            "Critical assumptions identified."
        );

        await setProgress(runId, 75);

        await ResearchRun.updateOne(
            { _id: runId },
            {
                $set: {
                    currentAgent: "evidence"
                }
            }
        );

        await emitEvent(
            runId,
            "evidence",
            "running",
            "Assessing claim-source relationships."
        );

        const verification = await evidenceAgent(
            runId,
            findings,
            sources
        );

        await saveAgentResult(
            runId,
            "evidence",
            verification
        );

        const finalFindings =
            verification.findings;

        await emitEvent(
            runId,
            "evidence",
            "completed",
            "Evidence assessment completed."
        );

        await Project.updateOne(
            {
                _id: project._id,
                status: "researching"
            },
            {
                $set: {
                    status: "review",

                    findings: finalFindings.map(
                        finding => ({
                            agent: finding.agent,
                            claim: finding.claim,

                            rationale:
                                finding.rationale +
                                "\nVerification: " +
                                finding.verificationReason,

                            sourceUrls:
                                finding.sourceUrls,

                            evidenceStatus:
                                finding.evidenceStatus
                        })
                    ),

                    sources,

                    humanReview: {
                        decision: "pending",
                        feedback: ""
                    },

                    report: null
                }
            }
        );

        await emitEvent(
            runId,
            "human",
            "pending",
            "Founder review is required before finalization."
        );

        await ResearchRun.updateOne(
            { _id: runId },
            {
                $set: {
                    status: "review",
                    active: false,
                    progress: 100,
                    currentAgent: "human",
                    warnings,
                    finishedAt: new Date(),
                    durationMs: Date.now() - started
                }
            }
        );

    } catch (error) {
        console.error(
            "Research execution failed:",
            error.name
        );

        await Project.updateOne(
            {
                _id: project._id,
                status: "researching"
            },
            {
                $set: {
                    status: "failed"
                }
            }
        );

        await ResearchRun.updateOne(
            { _id: runId },
            {
                $set: {
                    status: "failed",
                    active: false,

                    error:
                        "Research could not be completed. Check provider configuration and usage limits.",

                    finishedAt: new Date(),
                    durationMs: Date.now() - started
                },

                $push: {
                    events: {
                        agent: "orchestrator",
                        status: "failed",
                        message: "Research execution failed.",
                        timestamp: new Date()
                    }
                }
            }
        );
    }
}
