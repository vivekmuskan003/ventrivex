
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
    LoaderCircle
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
    children
}) {
    return (
        <section className="report-section">
            <div className="report-section-title">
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
            `founderlens-${id}-report.json`;

        document.body.appendChild(link);

        link.click();

        link.remove();

        setTimeout(() => {
            URL.revokeObjectURL(url);
        }, 1000);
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

                    <button onClick={() => window.print()}>
                        <Printer size={17} />
                        Print / Save PDF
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
                <span className="hr-kicker">
                    FOUNDERLENS INTELLIGENCE REPORT
                </span>

                <h1>{report.project.name}</h1>

                <h2>Startup Validation Report</h2>

                <p>
                    Generated on {
                        new Date(
                            report.generatedAt
                        ).toLocaleString()
                    }
                </p>

                <div className="report-reviewed">
                    <ShieldCheck size={20} />
                    Human review completed
                </div>
            </motion.header>

            <div className="report-metrics">
                {[
                    {
                        label: "Accepted",
                        value: summary.accepted,
                        color: "#34d399"
                    },
                    {
                        label: "Challenged",
                        value: summary.challenged,
                        color: "#fbbf24"
                    },
                    {
                        label: "Rejected",
                        value: summary.rejected,
                        color: "#f87171"
                    },
                    {
                        label: "Evidence coverage",
                        value:
                            summary.evidenceCoverage == null
                                ? "N/A"
                                : `${summary.evidenceCoverage}%`,
                        color: "#a78bfa"
                    }
                ].map(item => (
                    <div
                        className="report-metric"
                        key={item.label}
                    >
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

            <ReportSection
                icon={FileText}
                title="Executive summary"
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
            >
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
            </ReportSection>

            <ReportSection
                icon={AlertTriangle}
                title="Critical risks"
            >
                {report.risks.map(risk => (
                    <article
                        className="report-finding"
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

                {!report.risks.length && (
                    <p>
                        No risks recorded by the critic agent.
                    </p>
                )}
            </ReportSection>

            <ReportSection
                icon={AlertTriangle}
                title="Evidence gaps and bias indicators"
            >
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
            </ReportSection>

            <ReportSection
                icon={FlaskConical}
                title="Recommended validation experiments"
            >
                {report.validationExperiments.map(
                    (experiment, index) => (
                        <article
                            className="report-finding"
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
            </ReportSection>

            <ReportSection
                icon={Globe2}
                title="Sources and references"
            >
                {report.sources.map((source, index) => (
                    <article
                        className="report-finding"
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

                {!report.sources.length && (
                    <p>No retrieved sources recorded.</p>
                )}
            </ReportSection>

            <ReportSection
                icon={FileText}
                title="AI disclosure"
            >
                <p>{report.aiDisclosure.explanation}</p>

                <p>
                    Additional model calls during report
                    generation: {
                        report.aiDisclosure
                            .additionalReportModelCalls
                    }
                </p>

                {report.aiDisclosure.usage ? (
                    <pre className="report-usage">
                        {
                            JSON.stringify(
                                report.aiDisclosure.usage,
                                null,
                                2
                            )
                        }
                    </pre>
                ) : (
                    <p>
                        Research usage information was not
                        recorded for this run.
                    </p>
                )}
            </ReportSection>

            <ReportSection
                icon={AlertTriangle}
                title="Limitations"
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
                    Generated by FounderLens.
                    The final decision belongs to the founder.
                </p>
            </footer>
        </main>
    );
}
