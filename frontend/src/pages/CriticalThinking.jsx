
import {
    useEffect,
    useState
} from "react";

import {
    useParams,
    Link
} from "react-router-dom";

import {
    BrainCircuit,
    ShieldCheck,
    ShieldAlert,
    CircleHelp,
    Globe2,
    Network,
    FlaskConical,
    ScanSearch,
    GitCompare,
    ArrowLeft,
    LoaderCircle,
    ArrowRight,
    AlertTriangle
} from "lucide-react";

import {
    motion,
    AnimatePresence
} from "motion/react";

import AssumptionMap
    from "../components/critical/AssumptionMap";

import RiskMatrix
    from "../components/critical/RiskMatrix";

import EvidenceExplorer
    from "../components/critical/EvidenceExplorer";

import ValidationExperiments
    from "../components/critical/ValidationExperiments";

import {
    criticalThinkingService
} from "../services/criticalThinkingService";

import "../styles/critical-thinking.css";

const tabs = [
    {
        id: "assumptions",
        label: "Assumptions",
        icon: Network
    },
    {
        id: "evidence",
        label: "Evidence",
        icon: ScanSearch
    },
    {
        id: "risks",
        label: "Risk Matrix",
        icon: ShieldAlert
    },
    {
        id: "contradictions",
        label: "Contradictions",
        icon: GitCompare
    },
    {
        id: "experiments",
        label: "Experiments",
        icon: FlaskConical
    },
    {
        id: "bias",
        label: "Bias & Gaps",
        icon: BrainCircuit
    }
];

export default function CriticalThinking() {
    const { id } = useParams();

    const [analysis, setAnalysis] = useState(null);
    const [activeTab, setActiveTab] =
        useState("assumptions");

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        let active = true;

        setLoading(true);
        setError("");
        setAnalysis(null);

        criticalThinkingService.getAnalysis(id)
            .then(data => {
                if (active) setAnalysis(data);
            })
            .catch(error => {
                if (!active) return;

                setError(
                    error.response?.data?.message ||
                    "Unable to load critical analysis."
                );
            })
            .finally(() => {
                if (active) setLoading(false);
            });

        return () => {
            active = false;
        };
    }, [id]);

    if (loading) {
        return (
            <div className="ct-loading">
                <LoaderCircle size={32} />
                <p>Loading critical intelligence...</p>
            </div>
        );
    }

    if (error || !analysis) {
        return (
            <div className="ct-loading">
                <AlertTriangle size={32} />

                <h3>
                    {error || "Analysis unavailable."}
                </h3>

                <Link
                    to={`/human-review/${id}`}
                    className="ct-human-button"
                >
                    Begin Human Review
                    <ArrowRight size={19} />
                </Link>
            </div>
        );
    }

    const metrics = analysis.metrics;

    const cards = [
        {
            title: "Supported claims",
            value: metrics.supported,
            icon: ShieldCheck,
            color: "#34d399"
        },
        {
            title: "Contradicted claims",
            value: metrics.contradicted,
            icon: ShieldAlert,
            color: "#f87171"
        },
        {
            title: "Insufficient evidence",
            value: metrics.insufficient,
            icon: CircleHelp,
            color: "#fbbf24"
        },
        {
            title: "Retrieved sources",
            value: metrics.totalSources,
            icon: Globe2,
            color: "#38bdf8"
        }
    ];

    return (
        <main className="ct-page">
            <div className="ct-ambient" />

            <Link
                className="ct-back"
                to={`/research/${id}`}
            >
                <ArrowLeft size={17} />
                Back to research
            </Link>

            <motion.header
                className="ct-header"

                initial={{
                    opacity: 0,
                    y: 20
                }}

                animate={{
                    opacity: 1,
                    y: 0
                }}
            >
                <div>
                    <span className="ct-kicker">
                        <BrainCircuit size={15} />

                        FOUNDERLENS RESEARCH LAB
                    </span>

                    <h1>
                        Critical
                        {" "}
                        <span>Intelligence.</span>
                    </h1>

                    <p>
                        Challenge assumptions.
                        Inspect evidence.
                        Make informed decisions.
                    </p>

                    <div className="ct-project-name">
                        {analysis.projectName}
                    </div>
                </div>

                <div className="ct-coverage">
                    <div
                        className="ct-coverage-ring"

                        style={{
                            "--coverage":
                                `${metrics.evidenceCoverage ?? 0}%`
                        }}
                    >
                        <div>
                            <strong>
                                {metrics.evidenceCoverage == null
                                    ? "N/A"
                                    : `${metrics.evidenceCoverage}%`}
                            </strong>

                            <small>Coverage</small>
                        </div>
                    </div>

                    <span>Evidence assessment coverage</span>
                </div>
            </motion.header>

            <div className="ct-metrics">
                {cards.map((card, index) => {
                    const Icon = card.icon;

                    return (
                        <motion.article
                            className="ct-metric"
                            key={card.title}

                            style={{
                                "--metric-color": card.color
                            }}

                            initial={{
                                opacity: 0,
                                y: 15
                            }}

                            animate={{
                                opacity: 1,
                                y: 0
                            }}

                            transition={{
                                delay: index * 0.08
                            }}
                        >
                            <Icon size={23} />

                            <strong>{card.value}</strong>

                            <span>{card.title}</span>
                        </motion.article>
                    );
                })}
            </div>

            <nav
                className="ct-tabs"
                aria-label="Critical analysis sections"
            >
                {tabs.map(tab => {
                    const Icon = tab.icon;

                    return (
                        <button
                            key={tab.id}

                            className={
                                activeTab === tab.id
                                    ? "active"
                                    : ""
                            }

                            aria-pressed={
                                activeTab === tab.id
                            }

                            onClick={() =>
                                setActiveTab(tab.id)
                            }
                        >
                            <Icon size={17} />

                            {tab.label}
                        </button>
                    );
                })}
            </nav>

            <AnimatePresence mode="wait">
                <motion.section
                    key={activeTab}

                    className="ct-panel"

                    initial={{
                        opacity: 0,
                        y: 10
                    }}

                    animate={{
                        opacity: 1,
                        y: 0
                    }}

                    exit={{
                        opacity: 0,
                        y: -8
                    }}

                    transition={{ duration: 0.2 }}
                >
                    {activeTab === "assumptions" && (
                        <>
                            <h2>Assumption intelligence</h2>

                            <p className="ct-panel-description">
                                Explore the connections between
                                assumptions and related research.
                            </p>

                            <AssumptionMap
                                assumptions={
                                    analysis.assumptions
                                }
                            />
                        </>
                    )}

                    {activeTab === "evidence" && (
                        <>
                            <h2>Evidence explorer</h2>

                            <p className="ct-panel-description">
                                Inspect every claim and its
                                retrieved source material.
                            </p>

                            <EvidenceExplorer
                                findings={analysis.findings}
                                sources={analysis.sources}
                            />
                        </>
                    )}

                    {activeTab === "risks" && (
                        <>
                            <h2>Risk intelligence</h2>

                            <p className="ct-panel-description">
                                Prioritize risks by severity
                                and evidence availability.
                            </p>

                            <RiskMatrix
                                risks={analysis.risks}
                                sources={analysis.sources}
                            />
                        </>
                    )}

                    {activeTab === "contradictions" && (
                        <>
                            <h2>Contradicted claims</h2>

                            <p className="ct-panel-description">
                                Claims that the verification
                                agent assessed as conflicting
                                with retrieved evidence.
                            </p>

                            <EvidenceExplorer
                                findings={
                                    analysis.findings.filter(
                                        finding =>
                                            finding.evidenceStatus
                                            === "contradicted"
                                    )
                                }

                                sources={analysis.sources}
                            />
                        </>
                    )}

                    {activeTab === "experiments" && (
                        <>
                            <h2>Validation experiments</h2>

                            <p className="ct-panel-description">
                                Test important assumptions
                                before committing resources.
                            </p>

                            <ValidationExperiments
                                experiments={
                                    analysis.experiments
                                }
                            />
                        </>
                    )}

                    {activeTab === "bias" && (
                        <>
                            <h2>Bias indicators</h2>

                            {analysis.biasIndicators.map(
                                (indicator, index) => (
                                    <article
                                        className="ct-warning"
                                        key={index}
                                    >
                                        <AlertTriangle size={22} />

                                        <div>
                                            <h4>
                                                {indicator.title}
                                            </h4>

                                            <p>
                                                {
                                                    indicator
                                                    .explanation
                                                }
                                            </p>
                                        </div>
                                    </article>
                                )
                            )}

                            <h2 className="ct-section-heading">
                                Evidence gaps
                            </h2>

                            {analysis.evidenceGaps.map(
                                (gap, index) => (
                                    <article
                                        className="ct-gap"
                                        key={index}
                                    >
                                        <h4>{gap.title}</h4>

                                        <p>{gap.explanation}</p>
                                    </article>
                                )
                            )}

                            {!analysis.evidenceGaps.length && (
                                <p>No detected evidence gaps.</p>
                            )}

                            <h2 className="ct-section-heading">
                                Critical questions
                            </h2>

                            {analysis.criticalQuestions.map(
                                (question, index) => (
                                    <div
                                        className="ct-gap"
                                        key={index}
                                    >
                                        {index + 1}. {question}
                                    </div>
                                )
                            )}
                        </>
                    )}
                </motion.section>
            </AnimatePresence>

            <section className="ct-limitations">
                <AlertTriangle size={23} />

                <div>
                    <h3>Research limitations</h3>

                    <ul>
                        {analysis.limitations.map(
                            (limitation, index) => (
                                <li key={index}>
                                    {limitation}
                                </li>
                            )
                        )}
                    </ul>
                </div>
            </section>

            <section className="ct-human-banner">
                <div>
                    <span className="ct-kicker">
                        HUMAN IN THE LOOP
                    </span>

                    <h2>The final decision belongs to you.</h2>

                    <p>
                        AI has completed its assessment.
                        Human judgment is required before
                        finalizing the report.
                    </p>
                </div>

                <Link
                    to={`/research/${id}`}
                    className="ct-human-button"
                >
                    Return to research

                    <ArrowRight size={19} />
                </Link>
            </section>
        </main>
    );
}
