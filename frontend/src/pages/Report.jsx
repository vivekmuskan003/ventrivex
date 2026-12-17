
import { useEffect, useState } from "react";

import {
    useParams,
    useLocation,
    Link
} from "react-router-dom";

import {
    ShieldCheck,
    Download,
    Printer,
    ArrowLeft,
    LockKeyhole,
    FileText,
    FlaskConical,
    Globe2,
    Fingerprint,
    ExternalLink,
    AlertTriangle,
    LoaderCircle,
    UsersRound,
    CheckCircle2,
    CircleAlert,
    XCircle,
    ScanLine
} from "lucide-react";

import { motion } from "motion/react";

import {
    humanReviewService
} from "../services/humanReviewService";

import {
    workspaceService
} from "../services/workspaceService";

import "../styles/human-review.css";

const decisionLabels = {
    proceed: "Proceed",
    "validate-further": "Validate further",
    pivot: "Pivot",
    pause: "Pause"
};

function ReportSection({
    icon: Icon,
    title,
    id,
    index,
    children
}) {
    return (
        <section
            className="report-section"
            id={id}
        >
            <div className="report-section-title">
                <span className="report-section-number">
                    {index}
                </span>
                <Icon size={22} />
                <h2>{title}</h2>
            </div>

            {children}
        </section>
    );
}

export default function Report() {
    const { id } = useParams();

    const location = useLocation();

    const archived = location.pathname.startsWith(
        "/reports/"
    );

    const [report, setReport] = useState(null);

    const [loading, setLoading] = useState(true);

    const [error, setError] = useState("");

    useEffect(() => {
        let active = true;

        setLoading(true);
        setReport(null);
        setError("");

        const request = archived
            ? workspaceService.getArchivedReport(id)
            : humanReviewService.getReport(id);

        request
            .then(data => {
                if (active) setReport(data);
            })
            .catch(error => {
                if (!active) return;

                setError(
                    error.response?.data?.message ||
                    "Unable to load report."
                );
            })
            .finally(() => {
                if (active) setLoading(false);
            });

        return () => {
            active = false;
        };
    }, [id, archived]);

    function downloadJSON() {
        if (!report) return;

        const blob = new Blob(
            [JSON.stringify(report, null, 2)],
            {
                type: "application/json"
            }
        );

        const url = URL.createObjectURL(blob);

        const link = document.createElement("a");

        link.href = url;

        link.download =
            `ventrivex-${id}-report.json`;

        document.body.appendChild(link);

        link.click();

        link.remove();

        setTimeout(() => {
            URL.revokeObjectURL(url);
        }, 1000);
    }

    async function downloadPDF() {
        const { downloadReportPdf } = await import(
            "../utils/reportPdf"
        );

        downloadReportPdf(report);
    }

    if (loading) {
        return (
            <div className="hr-loading">
                <LoaderCircle
                    size={35}
                    className="hr-spinner"
                />

                <p>Loading validation report...</p>
            </div>
        );
    }

    if (!report) {
        return (
            <div className="hr-loading">
                <LockKeyhole size={45} />

                <h2>Report unavailable</h2>

                <p>{error}</p>

                <Link
                    className="hr-finalize"
                    to={
                        archived
                            ? "/reports"
                            : `/human-review/${id}`
                    }
                >
                    {archived
                        ? "Return to reports"
                        : "Open Human Judgment Center"}
                </Link>
            </div>
        );
    }

    const summary = report.executiveSummary;
    const coverage = typeof summary.evidenceCoverage === "number"
        ? Math.min(100, Math.max(0, summary.evidenceCoverage))
        : null;

    return (
        <main className="report-page">
            <div className="report-toolbar">
                <Link
                    to="/dashboard"
                    className="hr-back"
                >
                    <ArrowLeft size={17} />
                    Dashboard
                </Link>

                <div>
                    <button onClick={downloadJSON}>
                        <Download size={17} />
                        Export JSON
                    </button>

                    <button onClick={downloadPDF}>
                        <Download size={17} />
                        Download PDF
                    </button>

                    <button onClick={() => window.print()}>
                        <Printer size={17} />
                        Print
                    </button>
                </div>
            </div>

            <motion.header
                className="report-hero"

                initial={{
                    opacity: 0,
                    y: 15
                }}

                animate={{
                    opacity: 1,
                    y: 0
                }}
            >
                <div className="report-hero-main">
                    <span className="hr-kicker">
                        VENTRIVEX / VALIDATION REPORT
                    </span>

                    <h1>{report.project.name}</h1>

                    <h2>Startup Validation Report</h2>
                </div>

                <aside className="report-hero-meta">
                    <div className="report-reviewed">
                        <ShieldCheck size={17} />
                        Founder reviewed
                    </div>

                    <div className="report-decision-card">
                        <small>FOUNDER'S DECISION</small>
                        <strong>
                            {decisionLabels[
                                report.humanJudgment?.decision
                            ] || "Not recorded"}
                        </strong>
                    </div>

                    <div className="report-hero-bottom">
                        <div
                            className="report-coverage-ring"
                            style={{
                                "--report-coverage":
                                    `${coverage ?? 0}%`
                            }}
                            role="img"
                            aria-label={
                                coverage == null
                                    ? "Evidence coverage unavailable"
                                    : `Evidence coverage ${coverage}%`
                            }
                        >
                            <span>
                                {coverage == null
                                    ? "—"
                                    : `${coverage}%`}
                            </span>
                        </div>
                        <div>
                            <small>EVIDENCE COVERAGE</small>
                            <strong>
                                {new Date(
                                    report.generatedAt
                                ).toLocaleDateString(undefined, {
                                    year: "numeric",
                                    month: "short",
                                    day: "numeric"
                                })}
                            </strong>
                        </div>
                    </div>
                </aside>
            </motion.header>

            <div className="report-metrics">
                {[
                    {
                        label: "Accepted",
                        value: summary.accepted,
                        color: "#4ed8aa",
                        icon: CheckCircle2
                    },
                    {
                        label: "Challenged",
                        value: summary.challenged,
                        color: "#f5bd62",
                        icon: CircleAlert
                    },
                    {
                        label: "Rejected",
                        value: summary.rejected,
                        color: "#fa7987",
                        icon: XCircle
                    },
                    {
                        label: "Research findings",
                        value: report.findings.length,
                        color: "#83aaff",
                        icon: ScanLine
                    }
                ].map(item => (
                    <div
                        className="report-metric"
                        key={item.label}
                    >
                        <span
                            className="report-metric-icon"
                            style={{
                                "--metric-color": item.color
                            }}
                        >
                            <item.icon size={17} />
                        </span>
                        <strong
                            style={{
                                color: item.color
                            }}
                        >
                            {item.value}
                        </strong>

                        <span>{item.label}</span>
                    </div>
                ))}
            </div>

            <nav
                className="report-index"
                aria-label="Report sections"
            >
                <span>IN THIS REPORT</span>
                <a href="#report-summary">Executive summary</a>
                <a href="#report-findings">Findings</a>
                <a href="#report-risks">Risks</a>
                <a href="#report-experiments">Experiments</a>
                {report.boardroom && (
                    <a href="#report-boardroom">Boardroom</a>
                )}
                <a href="#report-sources">Sources</a>
            </nav>

            <ReportSection
                icon={FileText}
                title="Executive summary"
                id="report-summary"
                index="01"
            >
                <p>{summary.statement}</p>

                <h3>Startup description</h3>

                <p>
                    {report.project.description ||
                        report.project.problem ||
                        "No description supplied."}
                </p>

                <div className="report-founder-decision">
                    <small>FOUNDER'S DECISION</small>

                    <h3>
                        {
                            decisionLabels[
                                report.humanJudgment.decision
                            ]
                        }
                    </h3>

                    <p>
                        {report.humanJudgment.notes ||
                            "No additional founder notes."}
                    </p>
                </div>
            </ReportSection>

            <ReportSection
                icon={Fingerprint}
                title="Research findings and human judgment"
                id="report-findings"
                index="02"
            >
                <div className="report-card-grid">
                    {report.findings.map(finding => (
                        <article
                            className="report-finding"
                            key={finding.id}
                        >
                            <div className="report-finding-top">
                                <span
                                    className={
                                        `hr-evidence-status ${finding.evidenceStatus}`
                                    }
                                >
                                    {finding.evidenceStatus}
                                </span>

                                <span
                                    className={
                                        `report-human-status ${finding.humanDecision}`
                                    }
                                >
                                    Human: {finding.humanDecision}
                                </span>
                            </div>

                            <h3>{finding.claim}</h3>

                            <p>
                                {finding.verificationReason ||
                                    finding.rationale}
                            </p>

                            <h4>Founder reasoning</h4>

                            <p>
                                {finding.humanReasoning ||
                                    "No additional reasoning provided."}
                            </p>

                            <small>
                                Reviewed: {
                                    new Date(
                                        finding.reviewedAt
                                    ).toLocaleString()
                                }
                            </small>

                            {report.sources
                                .filter(source =>
                                    finding.sourceIds?.includes(
                                        source.id
                                    )
                                )
                                .map(source => (
                                    <a
                                        className="report-source-link"
                                        href={source.url}
                                        key={source.id}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                    >
                                        {source.title}

                                        <ExternalLink size={14} />
                                    </a>
                                ))}
                        </article>
                    ))}
                </div>
                {!report.findings.length && (
                    <p>No reviewed findings were included.</p>
                )}
            </ReportSection>

            <ReportSection
                icon={AlertTriangle}
                title="Critical risks"
                id="report-risks"
                index="03"
            >
                <div className="report-card-grid">
                    {report.risks.map(risk => (
                        <article
                            className="report-finding report-risk-card"
                            key={risk.id}
                        >
                            <small>
                                {risk.severity.toUpperCase()}
                                {" "}PRIORITY
                            </small>

                            <h3>{risk.assumption}</h3>

                            <p>{risk.description}</p>

                            <small>
                                Evidence basis: {risk.evidenceBasis}
                            </small>
                        </article>
                    ))}
                </div>

                {!report.risks.length && (
                    <p>
                        No risks recorded by the critic agent.
                    </p>
                )}
            </ReportSection>

            <ReportSection
                icon={AlertTriangle}
                title="Evidence gaps and bias indicators"
                id="report-gaps"
                index="04"
            >
                <div className="report-card-grid">
                    {[
                        ...report.evidenceGaps,
                        ...report.biasIndicators
                    ].map((item, index) => (
                        <article
                            className="report-finding"
                            key={index}
                        >
                            <h3>{item.title}</h3>

                            <p>{item.explanation}</p>
                        </article>
                    ))}
                </div>
            </ReportSection>

            <ReportSection
                icon={FlaskConical}
                title="Recommended validation experiments"
                id="report-experiments"
                index="05"
            >
                <div className="report-card-grid">
                    {report.validationExperiments.map(
                        (experiment, index) => (
                            <article
                                className="report-finding report-experiment-card"
                                key={experiment.id}
                            >
                                <small>
                                    EXPERIMENT {index + 1}
                                </small>

                                <h3>{experiment.assumption}</h3>

                                <p>{experiment.objective}</p>

                                <h4>Proposed method</h4>

                                <p>{experiment.method}</p>

                                <small>Not yet conducted</small>
                            </article>
                        )
                    )}
                </div>
            </ReportSection>

            {report.boardroom && (
                <ReportSection
                    icon={UsersRound}
                    title="AI Boardroom deliberation"
                    id="report-boardroom"
                    index="06"
                >
                    <p className="report-boardroom-disclaimer">
                        {report.boardroom.disclaimer}
                    </p>

                    {report.boardroom.arguments?.map(argument => (
                        <article
                            className="report-finding"
                            key={argument.argumentId}
                        >
                            <small>
                                {argument.perspective.toUpperCase()}
                            </small>
                            <h3>{argument.position}</h3>
                            <p>{argument.rationale}</p>
                            {!!argument.uncertainties?.length && (
                                <p>
                                    Uncertainties:{" "}
                                    {argument.uncertainties.join(" · ")}
                                </p>
                            )}
                            <small>
                                Findings:{" "}
                                {argument.findingIds?.join(", ") ||
                                    "None cited"}
                                {" · "}
                                Sources:{" "}
                                {argument.sourceIds?.join(", ") ||
                                    "None cited"}
                            </small>
                        </article>
                    ))}

                    {report.boardroom.challenges?.map(challenge => (
                        <article
                            className="report-finding"
                            key={challenge.id}
                        >
                            <small>
                                Challenge · {challenge.perspective}
                            </small>
                            <h3>{challenge.reason}</h3>
                            <p>
                                Missing information:{" "}
                                {challenge.missingInformation}
                            </p>
                        </article>
                    ))}

                    {report.boardroom.adjudication
                        ?.recommendedExperiments?.length > 0 && (
                        <div className="report-boardroom-summary">
                            <h3>Suggested experiments</h3>
                            <ul>
                                {report.boardroom.adjudication
                                    .recommendedExperiments.map(
                                        (item, index) => (
                                            <li key={index}>{item}</li>
                                        )
                                    )}
                            </ul>
                        </div>
                    )}

                    {report.boardroom.interventions?.length > 0 && (
                        <div className="report-boardroom-summary">
                            <h3>Founder interventions</h3>
                            {report.boardroom.interventions.map(item => (
                                <div key={item.id}>
                                    <p>
                                        <strong>
                                            {item.action.replace(/_/g, " ")}:
                                        </strong>{" "}
                                        {item.text}
                                    </p>
                                    {item.response && (
                                        <p>{item.response}</p>
                                    )}
                                </div>
                            ))}
                        </div>
                    )}
                </ReportSection>
            )}

            <ReportSection
                icon={Globe2}
                title="Sources and references"
                id="report-sources"
                index="07"
            >
                <div className="report-card-grid">
                    {report.sources.map((source, index) => (
                        <article
                            className="report-finding report-source-card"
                            key={source.id}
                        >
                            <small>
                                SOURCE {index + 1}
                                {" · "}
                                {source.publisher}
                            </small>

                            <a
                                className="report-source-link"
                                href={source.url}
                                target="_blank"
                                rel="noopener noreferrer"
                            >
                                {source.title}

                                <ExternalLink size={14} />
                            </a>

                            <p>{source.excerpt}</p>
                        </article>
                    ))}
                </div>

                {!report.sources.length && (
                    <p>No retrieved sources recorded.</p>
                )}
            </ReportSection>

            <ReportSection
                icon={AlertTriangle}
                title="Limitations"
                id="report-limitations"
                index="08"
            >
                <ul className="report-limitations">
                    {report.limitations.map(
                        (limitation, index) => (
                            <li key={index}>
                                {limitation}
                            </li>
                        )
                    )}
                </ul>
            </ReportSection>

            <footer className="report-footer">
                <ShieldCheck size={22} />

                <strong>
                    AI-assisted. Evidence-aware. Human-reviewed.
                </strong>

                <p>
                    Generated by Ventrivex.
                    The final decision belongs to the founder.
                </p>
            </footer>
        </main>
    );
}
