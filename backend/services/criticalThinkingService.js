
import { createHash } from "node:crypto";
import { createSourceId } from "../utils/sourceId.js";

function normalize(value) {
    return String(value || "")
        .toLowerCase()
        .replace(/[^\p{L}\p{N}\s]/gu, "")
        .replace(/\s+/g, " ")
        .trim();
}

function getAssumptionText(assumption) {
    if (typeof assumption === "string") {
        return assumption;
    }

    return assumption?.text ||
        assumption?.assumption ||
        assumption?.description ||
        "";
}

function calculateMetrics(findings, sources) {
    const supported = findings.filter(
        item => item.evidenceStatus === "supported"
    ).length;

    const contradicted = findings.filter(
        item => item.evidenceStatus === "contradicted"
    ).length;

    const insufficient = findings.length -
        supported - contradicted;

    return {
        totalFindings: findings.length,
        supported,
        contradicted,
        insufficient,
        totalSources: sources.length,

        evidenceCoverage: findings.length
            ? Math.round(
                (supported + contradicted) /
                findings.length * 100
            )
            : null
    };
}

function buildAssumptionMap(
    projectId,
    assumptions,
    challenges,
    findings
) {
    const occurrences = new Map();

    return assumptions.map(assumption => {
        const text = getAssumptionText(assumption);
        const normalizedText = normalize(text);
        const occurrence = occurrences.get(normalizedText) || 0;
        occurrences.set(normalizedText, occurrence + 1);

        const relatedChallenges = challenges.filter(
            challenge =>
                normalize(challenge.assumption) ===
                normalize(text)
        );

        const sourceIds = [
            ...new Set(
                relatedChallenges.flatMap(
                    challenge => challenge.sourceIds || []
                )
            )
        ];

        const relatedFindings = findings.filter(
            finding =>
                finding.sourceIds?.some(
                    id => sourceIds.includes(id)
                )
        );

        return {
            id: "asm-" + createHash("sha256")
                .update(
                    `${projectId}:${normalizedText}:${occurrence}`
                )
                .digest("hex")
                .slice(0, 20),
            text,

            status: relatedChallenges.length
                ? "challenged"
                : "unassessed",

            challenges: relatedChallenges,

            relatedFindings: relatedFindings.map(
                finding => ({
                    id: finding.id,
                    claim: finding.claim,
                    evidenceStatus: finding.evidenceStatus
                })
            ),

            sourceIds,

            relationshipType: "shared-source"
        };
    });
}

function buildRisks(challenges, sources) {
    const severityOrder = {
        high: 3,
        medium: 2,
        low: 1
    };

    const validSources = new Set(
        sources.map(source => source.id)
    );

    return challenges.map((challenge, index) => {
        const sourceIds = (
            challenge.sourceIds || []
        ).filter(id => validSources.has(id));

        return {
            id: `risk-${index + 1}`,

            assumption: challenge.assumption,
            description: challenge.challenge,

            severity: challenge.severity || "medium",

            sourceIds,

            evidenceBasis: sourceIds.length
                ? "cited"
                : "hypothesis",

            experiment: challenge.validationExperiment
        };
    }).sort(
        (a, b) =>
            severityOrder[b.severity] -
            severityOrder[a.severity]
    );
}

function buildExperiments(challenges) {
    return challenges
        .filter(
            challenge => challenge.validationExperiment
        )
        .map((challenge, index) => ({
            id: `experiment-${index + 1}`,

            assumption: challenge.assumption,

            objective:
                `Test whether this assumption holds: ${challenge.assumption}`,

            method: challenge.validationExperiment,

            priority: challenge.severity,

            status: "proposed",

            result: null
        }));
}

function detectEvidenceGaps(findings, assumptions) {
    const gaps = findings
        .filter(
            finding =>
                finding.evidenceStatus === "insufficient"
        )
        .map(finding => ({
            type: "insufficient-evidence",
            title: finding.claim,

            explanation:
                finding.verificationReason ||
                "Available evidence does not establish this claim.",

            findingId: finding.id
        }));

    assumptions
        .filter(item => item.status === "unassessed")
        .forEach(item => {
            gaps.push({
                type: "unassessed-assumption",

                title: item.text,

                explanation:
                    "No exact assumption assessment was found in the critic output."
            });
        });

    return gaps;
}

function detectBiasIndicators(
    findings,
    sources,
    assumptions
) {
    const indicators = [];

    const supported = findings.filter(
        finding =>
            finding.evidenceStatus === "supported"
    );

    const contradicted = findings.filter(
        finding =>
            finding.evidenceStatus === "contradicted"
    );

    if (supported.length >= 3 && !contradicted.length) {
        indicators.push({
            type: "confirmation-bias-risk",

            title: "Limited counterevidence",

            explanation:
                "The research contains supported claims but no contradicted claims. Search for disconfirming evidence before drawing conclusions."
        });
    }

    const domains = new Set(
        sources.map(
            source => source.publisher
        ).filter(Boolean)
    );

    if (sources.length >= 3 && domains.size <= 2) {
        indicators.push({
            type: "source-concentration",

            title: "Limited source diversity",

            explanation:
                "Retrieved evidence comes from very few domains. Independent sources may provide different perspectives."
        });
    }

    if (
        assumptions.some(
            assumption =>
                assumption.status === "unassessed"
        )
    ) {
        indicators.push({
            type: "assumption-coverage",

            title: "Incomplete assumption assessment",

            explanation:
                "Some founder assumptions were not explicitly matched to critic assessments."
        });
    }

    indicators.push({
        type: "selection-bias-risk",

        title: "Web research limitations",

        explanation:
            "Search results may overrepresent visible companies, popular opinions and published success stories."
    });

    return indicators;
}

export function buildCriticalAnalysis(project, run) {
    const results = run.agentResults || {};

    const findings = results.evidence?.findings || [];

    const challenges = results.critic?.challenges || [];

    const sources = (project.sources || []).map(source => {
        const plainSource =
            typeof source.toObject === "function"
                ? source.toObject()
                : source;

        return {
            ...plainSource,
            id: plainSource.id ||
                createSourceId(plainSource.url || "")
        };
    });

    const assumptions = buildAssumptionMap(
        project._id,
        project.assumptions || [],
        challenges,
        findings
    );

    const contradictions = findings
        .filter(
            finding =>
                finding.evidenceStatus === "contradicted"
        )
        .map(finding => ({
            id: finding.id,

            claim: finding.claim,

            explanation:
                finding.verificationReason,

            sourceIds: finding.sourceIds || []
        }));

    return {
        projectId: project._id,
        projectName: project.name,
        runId: run._id,

        generatedAt: new Date().toISOString(),

        metrics: calculateMetrics(findings, sources),

        assumptions,

        contradictions,

        risks: buildRisks(challenges, sources),

        experiments: buildExperiments(challenges),

        evidenceGaps: detectEvidenceGaps(
            findings,
            assumptions
        ),

        biasIndicators: detectBiasIndicators(
            findings,
            sources,
            assumptions
        ),

        findings,
        sources,

        criticalQuestions:
            results.critic?.criticalQuestions || [],

        limitations: [
            ...(results.evidence?.limitations || []),
            ...(run.warnings || []),

            "Evidence coverage measures assessed claims, not startup success probability.",

            "Risk severity is an AI-generated qualitative assessment.",

            "Shared-source relationships do not prove that a source supports an assumption.",

            "Bias indicators are warnings, not proof of bias."
        ]
    };
}
