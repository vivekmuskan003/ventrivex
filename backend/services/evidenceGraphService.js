function normalize(value) {
    return String(value || "")
        .toLowerCase()
        .replace(/[^\p{L}\p{N}\s]/gu, "")
        .replace(/\s+/g, " ")
        .trim();
}

function node(id, kind, label, subtitle, details, position) {
    return {
        id,
        type: "evidence",
        position,
        data: {
            kind,
            label,
            subtitle: subtitle || "",
            details: details || {}
        }
    };
}

function edge(source, target, label, index = 0) {
    return {
        id: `${source}-${label}-${target}-${index}`,
        source,
        target,
        label,
        type: "smoothstep",
        animated: false,
        data: { relationship: label }
    };
}

export function buildEvidenceGraph({
    project,
    run,
    analysis,
    boardroom,
    humanReview
}) {
    const nodes = [];
    const edges = [];
    const projectNodeId = `project-${project._id}`;
    const runId = String(run._id);
    const sources = analysis.sources.slice(0, 60);
    const findings = analysis.findings.slice(0, 40);
    const assumptions = analysis.assumptions.slice(0, 25);
    const risks = analysis.risks.slice(0, 30);
    const experiments = analysis.experiments.slice(0, 30);
    const sourceIds = new Set(
        sources.map(source => String(source.id))
    );
    const findingIds = new Set(
        findings.map(finding => String(finding.id))
    );

    nodes.push(node(
        projectNodeId,
        "project",
        project.name,
        "Startup hypothesis",
        {
            description: project.description,
            problem: project.problem,
            solution: project.solution,
            runId
        },
        { x: 0, y: 120 }
    ));

    assumptions.forEach((assumption, index) => {
        const id = `assumption-${assumption.id}`;
        nodes.push(node(
            id,
            "assumption",
            assumption.text,
            assumption.status,
            {
                assumptionId: assumption.id,
                status: assumption.status
            },
            { x: 300, y: index * 150 }
        ));
        edges.push(edge(projectNodeId, id, "assumes", index));
    });

    findings.forEach((finding, index) => {
        const id = `finding-${runId}-${finding.id}`;
        nodes.push(node(
            id,
            "finding",
            finding.claim,
            `${finding.agent || "research"} · ${finding.evidenceStatus}`,
            {
                findingId: String(finding.id),
                rationale: finding.rationale,
                verificationReason: finding.verificationReason,
                evidenceStatus: finding.evidenceStatus,
                runId
            },
            { x: 670, y: index * 115 }
        ));

        for (const [sourceIndex, sourceId] of (
            finding.sourceIds || []
        ).entries()) {
            const sourceNodeId = `source-${sourceId}`;

            if (sourceIds.has(String(sourceId))) {
                edges.push(edge(
                    id,
                    sourceNodeId,
                    "cites",
                    sourceIndex
                ));
            }
        }

        if (humanReview?.acknowledged) {
            const decision = humanReview.decisions.find(
                item => String(item.findingId) ===
                    String(finding.id)
            );

            if (decision) {
                const decisionId =
                    `decision-${runId}-${finding.id}`;
                nodes.push(node(
                    decisionId,
                    "decision",
                    `Founder: ${decision.decision}`,
                    "Human review",
                    {
                        findingId: String(finding.id),
                        reasoning: decision.reasoning,
                        reviewedAt: decision.reviewedAt
                    },
                    { x: 1010, y: index * 115 }
                ));
                edges.push(edge(
                    decisionId,
                    id,
                    "reviews",
                    index
                ));
            }
        }
    });

    sources.forEach((source, index) => {
        nodes.push(node(
            `source-${source.id}`,
            "source",
            source.title || source.publisher || source.id,
            source.publisher || source.url,
            {
                sourceId: String(source.id),
                url: source.url,
                excerpt: source.excerpt,
                retrievedAt: source.retrievedAt
            },
            { x: 1010, y: findings.length * 115 + index * 105 }
        ));
    });

    const riskNodeByAssumption = new Map();
    risks.forEach((risk, index) => {
        const id = `risk-${runId}-${risk.id}`;
        const key = normalize(risk.assumption);
        const previous = riskNodeByAssumption.get(key) || [];
        previous.push(id);
        riskNodeByAssumption.set(key, previous);

        nodes.push(node(
            id,
            "risk",
            risk.description,
            `${risk.severity} · ${risk.evidenceBasis}`,
            {
                assumption: risk.assumption,
                severity: risk.severity,
                evidenceBasis: risk.evidenceBasis,
                sourceIds: risk.sourceIds
            },
            { x: 300, y: 520 + index * 145 }
        ));

        const sourceRefs = (risk.sourceIds || [])
            .filter(sourceId => sourceIds.has(String(sourceId)));
        sourceRefs.forEach((sourceId, sourceIndex) => {
            edges.push(edge(
                id,
                `source-${sourceId}`,
                "cites",
                sourceIndex
            ));
        });
    });

    assumptions.forEach((assumption, index) => {
        const relatedRisks = riskNodeByAssumption.get(
            normalize(assumption.text)
        ) || [];

        relatedRisks.forEach((riskId, riskIndex) => {
            edges.push(edge(
                `assumption-${assumption.id}`,
                riskId,
                "challenged by",
                riskIndex + index
            ));
        });
    });

    experiments.forEach((experiment, index) => {
        const id = `experiment-${runId}-${experiment.id}`;
        nodes.push(node(
            id,
            "experiment",
            experiment.objective,
            `Suggested · ${experiment.priority}`,
            {
                method: experiment.method,
                status: experiment.status,
                result: experiment.result,
                assumption: experiment.assumption
            },
            { x: 670, y: 520 + index * 145 }
        ));

        const relatedRisks = riskNodeByAssumption.get(
            normalize(experiment.assumption)
        ) || [];
        relatedRisks.forEach((riskId, riskIndex) => {
            edges.push(edge(
                riskId,
                id,
                "suggests",
                riskIndex
            ));
        });
    });

    if (humanReview?.acknowledged) {
        const decisionId = `founder-decision-${runId}`;
        nodes.push(node(
            decisionId,
            "decision",
            `Founder decision: ${humanReview.founderDecision}`,
            "Human review checkpoint",
            {
                founderNotes: humanReview.founderNotes,
                finalizedAt: humanReview.finalizedAt
            },
            { x: 1360, y: 120 }
        ));
        edges.push(edge(
            projectNodeId,
            decisionId,
            "decides",
            0
        ));
    }

    if (boardroom) {
        const boardroomId = `boardroom-${boardroom._id}`;

        nodes.push(node(
            boardroomId,
            "boardroom",
            "AI Boardroom",
            boardroom.status === "completed"
                ? "Founder closed"
                : "Founder input pending",
            {
                disclaimer: boardroom.disclaimer,
                status: boardroom.status
            },
            { x: 0, y: 900 }
        ));
        edges.push(edge(
            projectNodeId,
            boardroomId,
            "deliberates",
            0
        ));

        boardroom.arguments.forEach((argument, index) => {
            const argumentId =
                `argument-${boardroom._id}-${argument.argumentId}`;
            nodes.push(node(
                argumentId,
                "argument",
                argument.position,
                argument.perspective,
                {
                    rationale: argument.rationale,
                    uncertainties: argument.uncertainties,
                    argumentId: argument.argumentId
                },
                { x: 300, y: 900 + index * 145 }
            ));
            edges.push(edge(
                boardroomId,
                argumentId,
                "perspective",
                index
            ));

            (argument.findingIds || [])
                .filter(findingId =>
                    findingIds.has(String(findingId))
                )
                .forEach((findingId, referenceIndex) => {
                    edges.push(edge(
                        argumentId,
                        `finding-${runId}-${findingId}`,
                        "references",
                        referenceIndex
                    ));
                });

            (argument.sourceIds || [])
                .filter(sourceId =>
                    sourceIds.has(String(sourceId))
                )
                .forEach((sourceId, referenceIndex) => {
                    edges.push(edge(
                        argumentId,
                        `source-${sourceId}`,
                        "cites",
                        referenceIndex
                    ));
                });
        });

        boardroom.challenges.forEach((challenge, index) => {
            const challengeId =
                `boardroom-challenge-${boardroom._id}-${challenge.id}`;
            const targetId =
                `argument-${boardroom._id}-${challenge.targetArgumentId}`;
            nodes.push(node(
                challengeId,
                "challenge",
                challenge.reason,
                `${challenge.perspective} · disagreement`,
                {
                    missingInformation: challenge.missingInformation,
                    suggestedResolution: challenge.suggestedResolution
                },
                { x: 670, y: 900 + index * 145 }
            ));
            edges.push(edge(
                challengeId,
                targetId,
                "challenges",
                index
            ));

            (challenge.findingIds || [])
                .filter(findingId =>
                    findingIds.has(String(findingId))
                )
                .forEach((findingId, referenceIndex) => {
                    edges.push(edge(
                        challengeId,
                        `finding-${runId}-${findingId}`,
                        "references",
                        referenceIndex
                    ));
                });

            (challenge.sourceIds || [])
                .filter(sourceId =>
                    sourceIds.has(String(sourceId))
                )
                .forEach((sourceId, referenceIndex) => {
                    edges.push(edge(
                        challengeId,
                        `source-${sourceId}`,
                        "cites",
                        referenceIndex
                    ));
                });
        });
    }

    return {
        projectId: String(project._id),
        runId,
        metrics: analysis.metrics,
        nodeCount: nodes.length,
        edgeCount: edges.length,
        truncated: {
            findings: analysis.findings.length > findings.length,
            sources: analysis.sources.length > sources.length,
            assumptions:
                analysis.assumptions.length > assumptions.length,
            risks: analysis.risks.length > risks.length,
            experiments:
                analysis.experiments.length > experiments.length
        },
        nodes,
        edges,
        relationships: [
            "cites",
            "references",
            "challenges",
            "suggests",
            "reviews",
            "assumes",
            "decides",
            "deliberates"
        ]
    };
}
