
export function generateValidationReport({
    project,
    run,
    analysis,
    decisions,
    founderNotes,
    founderDecision
}) {
    const decisionMap = new Map(
        decisions.map(item => [
            String(item.findingId),
            item
        ])
    );

    const reviewedFindings = analysis.findings.map(
        finding => {
            const review = decisionMap.get(
                String(finding.id)
            );

            return {
                ...finding,

                humanDecision: review.decision,

                humanReasoning:
                    review.reasoning || "",

                reviewedAt: review.reviewedAt
            };
        }
    );

    const accepted = reviewedFindings.filter(
        item => item.humanDecision === "accept"
    );

    const challenged = reviewedFindings.filter(
        item => item.humanDecision === "challenge"
    );

    const rejected = reviewedFindings.filter(
        item => item.humanDecision === "reject"
    );

    return {
        version: "1.0",

        title: `${project.name} — Startup Validation Report`,

        projectId: String(project._id),

        runId: String(run._id),

        generatedAt: new Date().toISOString(),

        project: {
            name: project.name,
            description: project.description || "",
            problem: project.problem || "",
            solution: project.solution || "",
            targetMarket: project.targetMarket || "",
            assumptions: project.assumptions || []
        },

        executiveSummary: {
            totalFindings: reviewedFindings.length,
            accepted: accepted.length,
            challenged: challenged.length,
            rejected: rejected.length,
            evidenceCoverage:
                analysis.metrics.evidenceCoverage,

            founderDecision,

            statement:
                "This report combines AI-assisted research with explicit human review. It is not a prediction of startup success."
        },

        research: {
            market: run.agentResults?.market || null,

            competitors:
                run.agentResults?.competitor || null,

            customers:
                run.agentResults?.customer || null
        },

        findings: reviewedFindings,

        acceptedFindings: accepted,

        challengedFindings: challenged,

        rejectedFindings: rejected,

        assumptions: analysis.assumptions,

        risks: analysis.risks,

        contradictions: analysis.contradictions,

        evidenceGaps: analysis.evidenceGaps,

        biasIndicators: analysis.biasIndicators,

        validationExperiments: analysis.experiments,

        criticalQuestions: analysis.criticalQuestions,

        sources: analysis.sources,

        humanJudgment: {
            completed: true,

            decision: founderDecision,

            notes: founderNotes,

            reviewedFindings:
                reviewedFindings.length,

            acknowledgment:
                "The founder understands that AI-generated research requires independent verification."
        },

        aiDisclosure: {
            usage: run.usage || null,

            additionalReportModelCalls: 0,

            explanation:
                "The final report was assembled programmatically from existing research and recorded human decisions."
        },

        limitations: [
            ...analysis.limitations,

            "Human acceptance does not independently verify factual accuracy.",

            "Rejected findings remain in the report for transparency.",

            "Proposed validation experiments have not necessarily been conducted."
        ]
    };
}
