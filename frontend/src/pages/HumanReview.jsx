
import { useEffect, useState } from "react";

import {
    Link,
    useParams,
    useNavigate
} from "react-router-dom";

import {
    Fingerprint,
    ShieldCheck,
    ShieldAlert,
    Check,
    X,
    LockKeyhole,
    Unlock,
    ArrowLeft,
    ArrowRight,
    ChevronDown,
    ExternalLink,
    LoaderCircle,
    Target,
    Compass,
    GitBranch,
    PauseCircle,
    BrainCircuit
} from "lucide-react";

import {
    motion,
    AnimatePresence
} from "motion/react";

import {
    humanReviewService
} from "../services/humanReviewService";

import "../styles/human-review.css";
import { useToast } from "../context/ToastContext";

const decisionOptions = [
    {
        value: "accept",
        label: "Accept",
        icon: Check
    },
    {
        value: "challenge",
        label: "Challenge",
        icon: ShieldAlert
    },
    {
        value: "reject",
        label: "Reject",
        icon: X
    }
];

const founderOptions = [
    {
        value: "proceed",
        title: "Proceed",
        description: "Continue exploring or building the idea.",
        icon: ArrowRight
    },
    {
        value: "validate-further",
        title: "Validate further",
        description: "Conduct experiments before committing.",
        icon: Target
    },
    {
        value: "pivot",
        title: "Pivot",
        description: "Reconsider the proposed direction.",
        icon: GitBranch
    },
    {
        value: "pause",
        title: "Pause",
        description: "Defer the idea until more information is available.",
        icon: PauseCircle
    }
];

export default function HumanReview() {
    const { id } = useParams();

    const navigate = useNavigate();
    const { notify } = useToast();
    const [data, setData] = useState(null);

    const [decisions, setDecisions] = useState({});

    const [expanded, setExpanded] = useState({});

    const [founderDecision, setFounderDecision] =
        useState("");

    const [founderNotes, setFounderNotes] =
        useState("");

    const [acknowledged, setAcknowledged] =
        useState(false);

    const [loading, setLoading] = useState(true);

    const [submitting, setSubmitting] =
        useState(false);

    const [error, setError] = useState("");

    useEffect(() => {
        let active = true;

        setLoading(true);
        setError("");
        setData(null);
        setDecisions({});
        setExpanded({});
        setFounderDecision("");
        setFounderNotes("");
        setAcknowledged(false);

        humanReviewService.getReview(id)
            .then(response => {
                if (!active) return;

                if (response.finalized) {
                    navigate(`/report/${id}`, {
                        replace: true
                    });

                    return;
                }

                setData(response);
            })
            .catch(error => {
                if (!active) return;

                setError(
                    error.response?.data?.message ||
                    "Unable to load human review."
                );
            })
            .finally(() => {
                if (active) setLoading(false);
            });

        return () => {
            active = false;
        };

    }, [id, navigate]);

    const findings =
        data?.analysis?.findings || [];

    const sources =
        data?.analysis?.sources || [];

    const isReviewed = finding => {
        const item = decisions[finding.id];

        if (!item?.decision) return false;

        if (item.decision === "accept") {
            return true;
        }

        return (
            item.reasoning?.trim().length >= 10
        );
    };

    const reviewedCount =
        findings.filter(isReviewed).length;

    const progress = findings.length
        ? Math.round(
            reviewedCount / findings.length * 100
        )
        : 0;

    const canFinalize =
        findings.length > 0 &&
        reviewedCount === findings.length &&
        acknowledged &&
        Boolean(founderDecision) &&
        !submitting;

    function updateDecision(findingId, decision) {
        setDecisions(previous => ({
            ...previous,

            [findingId]: {
                ...previous[findingId],
                decision
            }
        }));
    }

    function updateReasoning(findingId, reasoning) {
        setDecisions(previous => ({
            ...previous,

            [findingId]: {
                ...previous[findingId],
                reasoning
            }
        }));
    }

    function toggleExpanded(findingId) {
        setExpanded(previous => ({
            ...previous,

            [findingId]: !previous[findingId]
        }));
    }

    
async function finalize() {
    if (!canFinalize) return;

    setSubmitting(true);
    setError("");

    try {
        const payload = {
            runId: data.runId,

            decisions: findings.map(finding => ({
                findingId: String(finding.id),

                decision:
                    decisions[finding.id].decision,

                reasoning:
                    decisions[finding.id].reasoning || ""
            })),

            founderDecision,

            founderNotes,

            acknowledged
        };

        await humanReviewService.finalize(
            id,
            payload
        );

        notify("Validation report unlocked.", "success");

        navigate(`/report/${id}`);

    } catch (error) {
        const message =
            error.response?.data?.message ||
            "Something went wrong.";

        setError(
            error.response?.data?.message ||
            "Unable to finalize the review."
        );

        notify(message, "error");

    } finally {
        setSubmitting(false);
    }
}


    if (loading) {
        return (
            <div className="hr-loading">
                <LoaderCircle
                    size={35}
                    className="hr-spinner"
                />

                <p>Preparing human judgment center...</p>
            </div>
        );
    }

    if (!data) {
        return (
            <div className="hr-loading">
                <ShieldAlert size={36} />

                <h3>{error || "Review unavailable."}</h3>

                <Link to={`/research/${id}`}>
                    Return to research
                </Link>
            </div>
        );
    }

    return (
        <main className="hr-page">
            <div className="hr-ambient" />

            <Link
                to={`/critical-thinking/${id}`}
                className="hr-back"
            >
                <ArrowLeft size={17} />
                Critical intelligence
            </Link>

            <motion.header
                className="hr-header"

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
                    <span className="hr-kicker">
                        <Fingerprint size={16} />
                        HUMAN IN THE LOOP
                    </span>

                    <h1>
                        Intelligence informs.
                        <span>Humans decide.</span>
                    </h1>

                    <p>
                        Challenge the research, examine the
                        evidence and make your own decision.
                    </p>

                    <div className="hr-project">
                        {data.projectName}
                    </div>
                </div>

                <div className="hr-orb">
                    <div className="hr-orbit orbit-one" />

                    <div className="hr-orbit orbit-two" />

                    <div className="hr-orbit orbit-three" />

                    <div className="hr-orb-core">
                        <Fingerprint size={58} />
                    </div>
                </div>
            </motion.header>

            <div className="hr-layout">
                <div className="hr-main">
                    <section className="hr-section">
                        <span className="hr-kicker">
                            STEP 01
                        </span>

                        <h2>Review the research</h2>

                        <p className="hr-description">
                            Accepting a finding means you
                            consider it useful for your
                            decision, not that it has been
                            independently proven.
                        </p>

                        <fieldset
                            disabled={submitting}
                            className="hr-fieldset"
                        >
                            {findings.map((finding, index) => {
                                const item =
                                    decisions[finding.id] || {};

                                const linkedSources =
                                    sources.filter(
                                        source =>
                                            finding.sourceIds?.includes(
                                                source.id
                                            )
                                    );

                                return (
                                    <motion.article
                                        className={
                                            `hr-finding ${item.decision || ""}`
                                        }

                                        key={finding.id}

                                        initial={{
                                            opacity: 0,
                                            y: 12
                                        }}

                                        animate={{
                                            opacity: 1,
                                            y: 0
                                        }}

                                        transition={{
                                            delay:
                                                Math.min(index * 0.05, 0.3)
                                        }}
                                    >
                                        <div className="hr-finding-top">
                                            <small>
                                                FINDING {
                                                    String(index + 1)
                                                        .padStart(2, "0")
                                                }
                                            </small>

                                            <span className={
                                                `hr-evidence-status ${finding.evidenceStatus}`
                                            }>
                                                {finding.evidenceStatus}
                                            </span>
                                        </div>

                                        <h3>{finding.claim}</h3>

                                        <p>
                                            {finding.verificationReason ||
                                                finding.rationale}
                                        </p>

                                        <button
                                            type="button"

                                            className="hr-expand"

                                            aria-expanded={
                                                Boolean(expanded[finding.id])
                                            }

                                            onClick={() =>
                                                toggleExpanded(finding.id)
                                            }
                                        >
                                            Inspect evidence

                                            <ChevronDown
                                                size={16}

                                                style={{
                                                    transform:
                                                        expanded[finding.id]
                                                            ? "rotate(180deg)"
                                                            : "none"
                                                }}
                                            />
                                        </button>

                                        <AnimatePresence initial={false}>
                                            {expanded[finding.id] && (
                                                <motion.div
                                                    className="hr-evidence"

                                                    initial={{
                                                        opacity: 0,
                                                        height: 0
                                                    }}

                                                    animate={{
                                                        opacity: 1,
                                                        height: "auto"
                                                    }}

                                                    exit={{
                                                        opacity: 0,
                                                        height: 0
                                                    }}
                                                >
                                                    <h4>Agent rationale</h4>

                                                    <p>{finding.rationale}</p>

                                                    <h4>Retrieved sources</h4>

                                                    {linkedSources.map(
                                                        source => (
                                                            <div
                                                                className="hr-source"
                                                                key={source.id}
                                                            >
                                                                <a
                                                                    href={source.url}
                                                                    target="_blank"
                                                                    rel="noopener noreferrer"
                                                                >
                                                                    {source.title}

                                                                    <ExternalLink
                                                                        size={14}
                                                                    />
                                                                </a>

                                                                <p>
                                                                    {source.excerpt}
                                                                </p>
                                                            </div>
                                                        )
                                                    )}

                                                    {!linkedSources.length && (
                                                        <p>
                                                            No linked sources
                                                            available.
                                                        </p>
                                                    )}
                                                </motion.div>
                                            )}
                                        </AnimatePresence>

                                        <div className="hr-decisions">
                                            {decisionOptions.map(option => {
                                                const Icon = option.icon;

                                                return (
                                                    <button
                                                        type="button"

                                                        key={option.value}

                                                        className={
                                                            `hr-decision ${option.value} ${
                                                                item.decision === option.value
                                                                    ? "selected"
                                                                    : ""
                                                            }`
                                                        }

                                                        aria-pressed={
                                                            item.decision === option.value
                                                        }

                                                        onClick={() =>
                                                            updateDecision(
                                                                finding.id,
                                                                option.value
                                                            )
                                                        }
                                                    >
                                                        <Icon size={18} />

                                                        {option.label}
                                                    </button>
                                                );
                                            })}
                                        </div>

                                        {item.decision && (
                                            <div className="hr-reasoning">
                                                <label>
                                                    Your reasoning
                                                    {
                                                        item.decision === "accept"
                                                            ? " (optional)"
                                                            : " (required)"
                                                    }
                                                </label>

                                                <textarea
                                                    rows={3}

                                                    maxLength={3000}

                                                    value={
                                                        item.reasoning || ""
                                                    }

                                                    placeholder="Explain your decision..."

                                                    onChange={event =>
                                                        updateReasoning(
                                                            finding.id,
                                                            event.target.value
                                                        )
                                                    }
                                                />

                                                {item.decision !== "accept" && (
                                                    <small>
                                                        Minimum 10 characters
                                                    </small>
                                                )}
                                            </div>
                                        )}
                                    </motion.article>
                                );
                            })}
                        </fieldset>

                        {!findings.length && (
                            <div className="hr-error">
                                No findings available.
                                Run research again before
                                finalizing a report.
                            </div>
                        )}
                    </section>

                    <section className="hr-section">
                        <span className="hr-kicker">
                            STEP 02
                        </span>

                        <h2>Choose your direction</h2>

                        <p className="hr-description">
                            What do you intend to do after
                            reviewing the available evidence?
                        </p>

                        <fieldset
                            className="hr-fieldset"
                            disabled={submitting}
                        >
                            <div className="hr-strategy-grid">
                                {founderOptions.map(option => {
                                    const Icon = option.icon;

                                    return (
                                        <button
                                            type="button"

                                            key={option.value}

                                            className={
                                                `hr-strategy ${
                                                    founderDecision === option.value
                                                        ? "selected"
                                                        : ""
                                                }`
                                            }

                                            aria-pressed={
                                                founderDecision === option.value
                                            }

                                            onClick={() =>
                                                setFounderDecision(
                                                    option.value
                                                )
                                            }
                                        >
                                            <Icon size={24} />

                                            <strong>{option.title}</strong>

                                            <p>{option.description}</p>
                                        </button>
                                    );
                                })}
                            </div>

                            <div className="hr-reasoning">
                                <label>Founder notes</label>

                                <textarea
                                    rows={5}

                                    maxLength={5000}

                                    value={founderNotes}

                                    onChange={event =>
                                        setFounderNotes(event.target.value)
                                    }

                                    placeholder="What did you learn? What will you investigate next?"
                                />
                            </div>
                        </fieldset>
                    </section>

                    <section className="hr-section">
                        <span className="hr-kicker">
                            STEP 03
                        </span>

                        <h2>Final acknowledgment</h2>

                        <label className="hr-acknowledgment">
                            <input
                                type="checkbox"

                                disabled={submitting}

                                checked={acknowledged}

                                onChange={event =>
                                    setAcknowledged(
                                        event.target.checked
                                    )
                                }
                            />

                            <span>
                                I understand that this report
                                contains AI-assisted research,
                                may contain inaccuracies and
                                does not guarantee startup
                                success. I have reviewed the
                                findings and retain responsibility
                                for my decisions.
                            </span>
                        </label>
                    </section>
                </div>

                <aside className="hr-sidebar">
                    <div className="hr-progress-card">
                        <span className="hr-kicker">
                            REVIEW STATUS
                        </span>

                        <div
                            className="hr-progress-ring"

                            style={{
                                "--progress": `${progress}%`
                            }}
                        >
                            <div>
                                <strong>{progress}%</strong>

                                <small>Reviewed</small>
                            </div>
                        </div>

                        <h3>
                            {reviewedCount} of {findings.length}
                            {" "}findings reviewed
                        </h3>

                        <div className="hr-progress-list">
                            {decisionOptions.map(option => (
                                <div key={option.value}>
                                    <span>{option.label}</span>

                                    <strong>
                                        {
                                            findings.filter(
                                                finding =>
                                                    decisions[finding.id]?.decision
                                                        === option.value &&
                                                    isReviewed(finding)
                                            ).length
                                        }
                                    </strong>
                                </div>
                            ))}
                        </div>

                        <div className="hr-gate">
                            {canFinalize
                                ? <Unlock size={23} />
                                : <LockKeyhole size={23} />}

                            <div>
                                <strong>
                                    {canFinalize
                                        ? "Report ready"
                                        : "Report locked"}
                                </strong>

                                <p>
                                    Complete all review
                                    requirements to continue.
                                </p>
                            </div>
                        </div>

                        {error && (
                            <div
                                className="hr-error"
                                role="alert"
                            >
                                {error}
                            </div>
                        )}

                        <button
                            className="hr-finalize"

                            disabled={!canFinalize}

                            onClick={finalize}
                        >
                            {submitting
                                ? <LoaderCircle
                                    size={18}
                                    className="hr-spinner"
                                  />
                                : <ShieldCheck size={18} />}

                            {submitting
                                ? "Finalizing..."
                                : "Finalize report"}
                        </button>

                        <small className="hr-save-warning">
                            Decisions are saved when you
                            finalize. Leaving this page
                            before finalization discards
                            the current review.
                        </small>
                    </div>

                    <div className="hr-principle">
                        <BrainCircuit size={25} />

                        <h3>Think independently.</h3>

                        <p>
                            AI is a research assistant,
                            not the final authority.
                        </p>
                    </div>
                </aside>
            </div>
        </main>
    );
}
