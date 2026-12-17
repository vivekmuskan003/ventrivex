import { useEffect, useMemo, useState } from "react";
import { Link, useParams } from "react-router-dom";
import {
    AlertTriangle,
    ArrowLeft,
    BriefcaseBusiness,
    CheckCircle2,
    CircleHelp,
    Fingerprint,
    Lightbulb,
    LoaderCircle,
    MessageSquareText,
    Send,
    ShieldAlert,
    UsersRound
} from "lucide-react";
import { useToast } from "../context/ToastContext";
import { boardroomService } from "../services/boardroomService";
import { criticalThinkingService } from "../services/criticalThinkingService";
import { projectService } from "../services/projectService";
import { researchService } from "../services/researchService";
import "../styles/boardroom.css";

const perspectiveInfo = {
    opportunity: {
        title: "Opportunity",
        icon: Lightbulb
    },
    researcher: {
        title: "Research quality",
        icon: CheckCircle2
    },
    operator: {
        title: "Operations",
        icon: BriefcaseBusiness
    },
    customer: {
        title: "Customer impact",
        icon: UsersRound
    },
    risk: {
        title: "Risk",
        icon: ShieldAlert
    }
};

function References({ findingIds = [], sourceIds = [], analysis }) {
    const findings = new Map(
        (analysis?.findings || []).map(item => [
            String(item.id),
            item
        ])
    );
    const sources = new Map(
        (analysis?.sources || []).map(item => [
            String(item.id),
            item
        ])
    );

    return (
        <div className="br-references">
            {findingIds.map(id => (
                <span className="br-reference" key={`finding-${id}`}>
                    Finding: {findings.get(id)?.claim || id}
                </span>
            ))}

            {sourceIds.map(id => {
                const source = sources.get(id);

                return source?.url ? (
                    <a
                        className="br-reference"
                        href={source.url}
                        key={`source-${id}`}
                        rel="noreferrer"
                        target="_blank"
                    >
                        Source: {source.title || source.publisher || id}
                    </a>
                ) : (
                    <span className="br-reference" key={`source-${id}`}>
                        Source: {id}
                    </span>
                );
            })}

            {!findingIds.length && !sourceIds.length && (
                <span className="br-no-reference">
                    No research IDs cited
                </span>
            )}
        </div>
    );
}

function ListSection({ title, items, icon: Icon }) {
    if (!items?.length) return null;

    return (
        <section className="br-list-section">
            <h3>
                {Icon && <Icon size={17} />}
                {title}
            </h3>
            <ul>
                {items.map((item, index) => (
                    <li key={`${title}-${index}`}>{item}</li>
                ))}
            </ul>
        </section>
    );
}

export default function Boardroom() {
    const { id } = useParams();
    const { notify } = useToast();
    const [project, setProject] = useState(null);
    const [run, setRun] = useState(null);
    const [analysis, setAnalysis] = useState(null);
    const [session, setSession] = useState(null);
    const [loadedId, setLoadedId] = useState(null);
    const [starting, setStarting] = useState(false);
    const [consent, setConsent] = useState(false);
    const [message, setMessage] = useState("");
    const [action, setAction] = useState("challenge");
    const [targetArgumentId, setTargetArgumentId] = useState("");
    const [sending, setSending] = useState(false);
    const [error, setError] = useState("");

    useEffect(() => {
        let active = true;

        researchService.get(id)
            .then(async researchRun => {
                if (!active) return;
                setError("");
                setRun(researchRun);
                setAnalysis(null);
                setSession(null);
                setProject(await projectService.getById(id));

                if (researchRun.status !== "review") return;

                const [criticalAnalysis, latest] =
                    await Promise.all([
                        criticalThinkingService.getAnalysis(id),
                        boardroomService.getLatest(
                            id,
                            researchRun._id
                        )
                    ]);

                if (!active) return;
                setAnalysis(criticalAnalysis);
                setSession(latest);
            })
            .catch(loadError => {
                if (!active) return;
                setRun(null);
                setAnalysis(null);
                setSession(null);
                setError(
                    loadError.response?.data?.message ||
                    "Unable to load Boardroom research."
                );
            })
            .finally(() => {
                if (active) setLoadedId(id);
            });

        return () => {
            active = false;
        };
    }, [id]);

    const loading = loadedId !== id;

    useEffect(() => {
        if (
            !session?._id ||
            ![
                "queued",
                "running",
                "answering_follow_up"
            ].includes(session.status)
        ) {
            return undefined;
        }

        const timer = window.setInterval(async () => {
            try {
                const latest = await boardroomService.getSession(
                    session._id
                );
                setSession(latest);
            } catch (pollError) {
                notify(
                    pollError.response?.data?.message ||
                    "Unable to refresh Boardroom status.",
                    "error"
                );
            }
        }, 1800);

        return () => window.clearInterval(timer);
    }, [session?._id, session?.status, notify]);

    const sourcesById = useMemo(
        () => new Map(
            (analysis?.sources || []).map(source => [
                String(source.id),
                source
            ])
        ),
        [analysis]
    );

    async function startBoardroom() {
        if (!run?._id || !consent || starting) return;

        setStarting(true);
        setError("");

        try {
            const result = await boardroomService.start(id, {
                runId: run._id,
                consent: true
            });
            const latest = await boardroomService.getSession(
                result.sessionId
            );
            setSession(latest);
        } catch (startError) {
            const text =
                startError.response?.data?.message ||
                "Unable to start AI Boardroom.";
            setError(text);
            notify(text, "error");
        } finally {
            setStarting(false);
        }
    }

    async function submitIntervention(isFollowUp) {
        const text = message.trim();
        if (!text || !session?._id || sending) return;

        setSending(true);

        try {
            if (isFollowUp) {
                await boardroomService.followUp(
                    session._id,
                    {
                        text,
                        targetArgumentId:
                            targetArgumentId || undefined
                    }
                );
            } else {
                await boardroomService.intervene(
                    session._id,
                    {
                        action,
                        text,
                        targetArgumentId:
                            targetArgumentId || undefined
                    }
                );
            }

            setMessage("");
            const latest = await boardroomService.getSession(
                session._id
            );
            setSession(latest);
            notify(
                isFollowUp
                    ? "Boardroom follow-up added."
                    : "Founder intervention recorded.",
                "success"
            );
        } catch (sendError) {
            notify(
                sendError.response?.data?.message ||
                "Unable to save Boardroom input.",
                "error"
            );
        } finally {
            setSending(false);
        }
    }

    async function endSession() {
        if (!session?._id || sending) return;

        setSending(true);
        try {
            await boardroomService.end(session._id);
            setSession(await boardroomService.getSession(session._id));
            notify(
                "Boardroom completed. Human review is now available.",
                "success"
            );
        } catch (endError) {
            notify(
                endError.response?.data?.message ||
                "Unable to end Boardroom session.",
                "error"
            );
        } finally {
            setSending(false);
        }
    }

    if (loading) {
        return (
            <div className="br-state">
                <LoaderCircle className="br-spinner" size={30} />
                <p>Loading research and Boardroom status...</p>
            </div>
        );
    }

    if (error && !run) {
        return (
            <div className="br-state">
                <AlertTriangle size={30} />
                <h2>{error}</h2>
                <Link to={`/research/${id}`}>Return to research</Link>
            </div>
        );
    }

    const readyForReview = run?.status === "review";
    const canIntervene = session?.status === "awaiting_founder";
    const findingsById = new Map(
        (analysis?.findings || []).map(finding => [
            String(finding.id),
            finding
        ])
    );
    const followUpsRemaining = Math.max(
        0,
        (session?.maxFollowUps || 0) -
        (session?.followUpCalls || 0)
    );

    return (
        <main className="br-page">
            <Link to={`/critical-thinking/${id}`} className="br-back">
                <ArrowLeft size={16} />
                Critical intelligence
            </Link>

            <header className="br-header">
                <div>
                    <span className="br-kicker">
                        <UsersRound size={16} />
                        EVIDENCE-GROUNDED DELIBERATION
                    </span>
                    <h1>AI <span>Boardroom</span></h1>
                    <p>
                        Five analytical perspectives surface
                        disagreement and evidence gaps. You remain
                        the decision-maker.
                    </p>
                    {run?.status === "review" && (
                        <span className="br-project">
                            Research run {String(run._id).slice(-8)}
                        </span>
                    )}
                </div>
                <div className="br-disclaimer">
                    <AlertTriangle size={18} />
                    <p>
                        AI-generated perspectives are not independent
                        human experts and are not evidence.
                    </p>
                </div>
            </header>

            {error && <div className="br-inline-error">{error}</div>}

            {!readyForReview && (
                <section className="br-panel br-empty">
                    <h2>Research must finish first</h2>
                    <p>
                        Boardroom uses findings and source IDs from a
                        completed research run.
                    </p>
                    <Link to={`/research/${id}`} className="br-button">
                        Open research
                    </Link>
                </section>
            )}

            {readyForReview &&
                project?.status === "review" &&
                !session && (
                    <section className="br-panel br-start">
                        <h2>Prepare the discussion</h2>
                        <p>
                            The configured AI provider will process this
                            project and its saved research to produce five
                            analytical perspectives.
                        </p>
                        <label className="br-consent">
                            <input
                                checked={consent}
                                onChange={event =>
                                    setConsent(event.target.checked)
                                }
                                type="checkbox"
                            />
                            <span>
                                I consent to sending this project and its
                                research to the configured AI provider.
                            </span>
                        </label>
                        <button
                            className="br-button"
                            disabled={!consent || starting}
                            onClick={startBoardroom}
                            type="button"
                        >
                            {starting ? (
                                <LoaderCircle
                                    className="br-spinner"
                                    size={17}
                                />
                            ) : (
                                <UsersRound size={17} />
                            )}
                            Start AI Boardroom
                        </button>
                    </section>
                )}

            {readyForReview &&
                project?.status === "completed" &&
                !session && (
                    <section className="br-panel br-empty">
                        <h2>Human review is already finalized</h2>
                        <p>
                            Start Boardroom before the founder checkpoint
                            to include its discussion in the final report.
                        </p>
                        <Link
                            className="br-button"
                            to={`/human-review/${id}`}
                        >
                            Open human review
                        </Link>
                    </section>
                )}

            {session && (
                <>
                    {[
                        "queued",
                        "running",
                        "answering_follow_up"
                    ].includes(session.status) && (
                        <section
                            className="br-panel br-progress"
                            role="status"
                            aria-live="polite"
                        >
                            <div
                                className="br-progress-emblem"
                                aria-hidden="true"
                            >
                                <span />
                                <span />
                                <LoaderCircle
                                    className="br-spinner"
                                    size={20}
                                />
                            </div>
                            <div className="br-progress-main">
                                <span className="br-progress-label">
                                    <i />
                                    Live analysis
                                </span>
                                <h2>
                                    {session.status === "answering_follow_up"
                                        ? "Responding to your question"
                                        : "Building the discussion"}
                                </h2>
                                <p>
                                    {session.events?.at(-1)?.message ||
                                        "Checking research evidence..."}
                                </p>
                                <div
                                    className="br-progress-track"
                                    aria-hidden="true"
                                >
                                    <span />
                                </div>
                            </div>
                            <div className="br-progress-usage">
                                <small>PROVIDER CALLS</small>
                                <strong>{session.llmCalls}</strong>
                                <span>of {session.maxLLMCalls} allowed</span>
                            </div>
                        </section>
                    )}

                    {session.status === "failed" && (
                        <section className="br-panel br-failed">
                            <AlertTriangle size={22} />
                            <div>
                                <h2>Boardroom could not be completed</h2>
                                <p>
                                    {session.error ||
                                        "The AI provider could not produce a valid analysis."}
                                </p>
                                <label className="br-consent">
                                    <input
                                        checked={consent}
                                        onChange={event =>
                                            setConsent(
                                                event.target.checked
                                            )
                                        }
                                        type="checkbox"
                                    />
                                    <span>
                                        I consent to retrying with the
                                        configured AI provider.
                                    </span>
                                </label>
                                <button
                                    className="br-button"
                                    disabled={!consent || starting}
                                    onClick={startBoardroom}
                                    type="button"
                                >
                                    {starting
                                        ? "Retrying..."
                                        : "Retry AI Boardroom"}
                                </button>
                            </div>
                        </section>
                    )}

                    {session.arguments?.length > 0 && (
                        <>
                            <section className="br-perspective-grid">
                                {session.arguments.map(argument => {
                                    const info = perspectiveInfo[
                                        argument.perspective
                                    ];
                                    const Icon = info?.icon || CircleHelp;

                                    return (
                                        <article
                                            className="br-perspective"
                                            key={argument.argumentId}
                                        >
                                            <div className="br-card-title">
                                                <span>
                                                    <Icon size={19} />
                                                </span>
                                                <h2>
                                                    {info?.title ||
                                                        argument.perspective}
                                                </h2>
                                            </div>
                                            <strong>{argument.position}</strong>
                                            <p>{argument.rationale}</p>
                                            <ListSection
                                                title="Assumptions"
                                                items={argument.assumptions}
                                            />
                                            <ListSection
                                                title="Uncertainties"
                                                items={argument.uncertainties}
                                                icon={AlertTriangle}
                                            />
                                            <ListSection
                                                title="Questions"
                                                items={argument.questions}
                                                icon={CircleHelp}
                                            />
                                            <References
                                                analysis={analysis}
                                                findingIds={
                                                    argument.findingIds
                                                }
                                                sourceIds={argument.sourceIds}
                                            />
                                        </article>
                                    );
                                })}
                            </section>

                            <section className="br-panel">
                                <div className="br-section-heading">
                                    <div>
                                        <span className="br-kicker">
                                            <ShieldAlert size={15} />
                                            DISAGREEMENTS
                                        </span>
                                        <h2>Challenges and counterpoints</h2>
                                    </div>
                                    <span>
                                        {session.challenges?.length || 0} items
                                    </span>
                                </div>
                                {!session.challenges?.length && (
                                    <p className="br-muted">
                                        No explicit disagreement was generated.
                                        This is not proof of consensus.
                                    </p>
                                )}
                                <div className="br-challenge-list">
                                    {session.challenges?.map(challenge => (
                                        <article
                                            className="br-challenge"
                                            key={challenge.id}
                                        >
                                            <div>
                                                <span>
                                                    {perspectiveInfo[
                                                        challenge.perspective
                                                    ]?.title}
                                                </span>
                                                <small>
                                                    challenges{" "}
                                                    {perspectiveInfo[
                                                        session.arguments.find(
                                                            item =>
                                                                item.argumentId ===
                                                                challenge.targetArgumentId
                                                        )?.perspective
                                                    ]?.title ||
                                                        challenge.targetArgumentId}
                                                </small>
                                            </div>
                                            <p>{challenge.reason}</p>
                                            <p className="br-muted">
                                                Missing: {
                                                    challenge.missingInformation
                                                }
                                            </p>
                                            <References
                                                analysis={analysis}
                                                findingIds={
                                                    challenge.findingIds
                                                }
                                                sourceIds={challenge.sourceIds}
                                            />
                                        </article>
                                    ))}
                                </div>
                            </section>

                            {["awaiting_founder", "completed"].includes(
                                session.status
                            ) && session.adjudication && (
                                <section className="br-panel br-adjudication">
                                    <div className="br-section-heading">
                                        <div>
                                            <span className="br-kicker">
                                                <CheckCircle2 size={15} />
                                                ADJUDICATION
                                            </span>
                                            <h2>What the evidence can support</h2>
                                        </div>
                                    </div>
                                    <div className="br-classifications">
                                        {[
                                            ["Supported", "supportedArgumentIds"],
                                            ["Contradicted", "contradictedArgumentIds"],
                                            ["Insufficient", "insufficientArgumentIds"]
                                        ].map(([label, key]) => (
                                            <div key={key}>
                                                <h3>{label}</h3>
                                                {session.adjudication[key]?.length
                                                    ? session.adjudication[key].map(
                                                        argumentId => (
                                                            <span key={argumentId}>
                                                                {perspectiveInfo[
                                                                    argumentId.replace(
                                                                        "arg-",
                                                                        ""
                                                                    )
                                                                ]?.title ||
                                                                    argumentId}
                                                            </span>
                                                        )
                                                    )
                                                    : <p>None classified</p>}
                                            </div>
                                        ))}
                                    </div>
                                    <ListSection
                                        title="Unresolved disagreements"
                                        items={session.adjudication
                                            .unresolvedDisagreements?.map(
                                                item =>
                                                    `${item.summary} Evidence needed: ${item.additionalEvidenceNeeded}`
                                            )}
                                        icon={MessageSquareText}
                                    />
                                    <ListSection
                                        title="Critical evidence gaps"
                                        items={session.adjudication
                                            .criticalEvidenceGaps}
                                        icon={AlertTriangle}
                                    />
                                    <ListSection
                                        title="Suggested validation experiments"
                                        items={session.adjudication
                                            .recommendedExperiments}
                                        icon={CheckCircle2}
                                    />
                                    <ListSection
                                        title="Questions for the founder"
                                        items={session.adjudication
                                            .founderQuestions}
                                        icon={CircleHelp}
                                    />
                                    {!!session.adjudication.limitations?.length && (
                                        <ListSection
                                            title="Limitations"
                                            items={session.adjudication.limitations}
                                        />
                                    )}
                                </section>
                            )}

                            {session.interventions?.length > 0 && (
                                <section className="br-panel">
                                    <h2>Founder interventions</h2>
                                    <div className="br-interventions">
                                        {session.interventions.map(item => (
                                            <article key={item.id}>
                                                <span>
                                                    {item.action.replace(/_/g, " ")}
                                                </span>
                                                <p>{item.text}</p>
                                                {item.response && (
                                                    <blockquote>
                                                        {item.response}
                                                        <References
                                                            analysis={analysis}
                                                            findingIds={
                                                                item.findingIds
                                                            }
                                                            sourceIds={
                                                                item.sourceIds
                                                            }
                                                        />
                                                    </blockquote>
                                                )}
                                                {item.responseStatus === "pending" && (
                                                    <p className="br-pending">
                                                        The Boardroom is preparing a
                                                        response...
                                                    </p>
                                                )}
                                                {item.responseStatus === "failed" && (
                                                    <p className="br-inline-error">
                                                        {item.responseError ||
                                                            "Unable to generate a response."}
                                                    </p>
                                                )}
                                            </article>
                                        ))}
                                    </div>
                                </section>
                            )}

                            {canIntervene && (
                                <section className="br-panel br-founder-panel">
                                    <div className="br-section-heading">
                                        <div>
                                            <span className="br-kicker">
                                                <Fingerprint size={15} />
                                                FOUNDER INPUT
                                            </span>
                                            <h2>Challenge or ask the room</h2>
                                        </div>
                                        <span>
                                            {followUpsRemaining} AI follow-ups left
                                        </span>
                                    </div>
                                    <label className="br-field-label" htmlFor="br-target">
                                        Optional perspective
                                    </label>
                                    <select
                                        id="br-target"
                                        value={targetArgumentId}
                                        onChange={event =>
                                            setTargetArgumentId(event.target.value)
                                        }
                                    >
                                        <option value="">All perspectives</option>
                                        {session.arguments.map(argument => (
                                            <option
                                                key={argument.argumentId}
                                                value={argument.argumentId}
                                            >
                                                {perspectiveInfo[
                                                    argument.perspective
                                                ]?.title}
                                            </option>
                                        ))}
                                    </select>
                                    <label className="br-field-label" htmlFor="br-message">
                                        Your question or challenge
                                    </label>
                                    <textarea
                                        id="br-message"
                                        maxLength={2000}
                                        onChange={event =>
                                            setMessage(event.target.value)
                                        }
                                        placeholder="Point out a concern, request clarification, or ask what evidence would change the conclusion."
                                        value={message}
                                    />
                                    <div className="br-actions">
                                        <button
                                            className="br-button secondary"
                                            disabled={!message.trim() || sending}
                                            onClick={() =>
                                                submitIntervention(true)
                                            }
                                            type="button"
                                        >
                                            <Send size={16} />
                                            Ask the room
                                        </button>
                                        <select
                                            aria-label="Founder intervention type"
                                            onChange={event =>
                                                setAction(event.target.value)
                                            }
                                            value={action}
                                        >
                                            <option value="challenge">
                                                Challenge
                                            </option>
                                            <option value="clarify">
                                                Clarify
                                            </option>
                                            <option value="request_research">
                                                Request targeted research
                                            </option>
                                        </select>
                                        <button
                                            className="br-button outline"
                                            disabled={!message.trim() || sending}
                                            onClick={() =>
                                                submitIntervention(false)
                                            }
                                            type="button"
                                        >
                                            Record intervention
                                        </button>
                                        <button
                                            className="br-button end"
                                            disabled={sending}
                                            onClick={endSession}
                                            type="button"
                                        >
                                            End and continue to review
                                        </button>
                                    </div>
                                    {action === "request_research" && (
                                        <p className="br-muted">
                                            This request is saved in the session.
                                            It does not launch a new search.
                                        </p>
                                    )}
                                    <p className="br-muted">
                                        {session.llmCalls} / {session.maxLLMCalls} AI calls used.
                                        Source references are checked against this research run.
                                    </p>
                                </section>
                            )}

                            {session.status === "completed" && (
                                <section className="br-completed">
                                    <CheckCircle2 size={20} />
                                    <p>
                                        Boardroom closed. Its discussion will be
                                        included in the report snapshot when you
                                        complete human review.
                                    </p>
                                    <Link
                                        to={`/human-review/${id}`}
                                        className="br-button"
                                    >
                                        Continue to human review
                                    </Link>
                                </section>
                            )}

                            <section className="br-source-note">
                                <h3>Evidence reference integrity</h3>
                                <p>
                                    Boardroom citations are limited to findings
                                    and source IDs persisted for this run.
                                    Referencing a source does not prove that it
                                    supports a claim.
                                </p>
                                {session.invalidReferenceCount > 0 && (
                                    <p>
                                        {session.invalidReferenceCount} invalid
                                        AI-generated reference(s) were removed.
                                    </p>
                                )}
                                <div className="br-source-count">
                                    {findingsById.size} findings ·{" "}
                                    {sourcesById.size} sources
                                </div>
                            </section>
                        </>
                    )}
                </>
            )}
        </main>
    );
}
