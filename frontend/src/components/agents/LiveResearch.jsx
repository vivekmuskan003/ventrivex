
import {
    useState,
    useEffect
} from "react";

import {
    BrainCircuit,
    Globe2,
    Building2,
    UsersRound,
    ShieldAlert,
    ShieldCheck,
    CheckCircle2,
    Circle,
    LoaderCircle,
    AlertCircle,
    Play,
    ArrowRight
} from "lucide-react";

import { Link } from "react-router-dom";

import {
    researchService
} from "../../services/researchService";

import {
    getErrorMessage
} from "../../services/api";

import "../../styles/research-live.css";

const agents = [
    {
        id: "market",
        name: "Market Intelligence",
        icon: Globe2
    },
    {
        id: "competitor",
        name: "Competitor Discovery",
        icon: Building2
    },
    {
        id: "customer",
        name: "Customer Research",
        icon: UsersRound
    },
    {
        id: "critic",
        name: "Devil's Advocate",
        icon: ShieldAlert
    },
    {
        id: "evidence",
        name: "Evidence Verification",
        icon: ShieldCheck
    }
];

export default function LiveResearch({ project }) {
    const [run, setRun] = useState(null);
    const [starting, setStarting] = useState(false);
    const [loading, setLoading] = useState(true);
    const [consent, setConsent] = useState(false);
    const [error, setError] = useState("");
    const [polling, setPolling] = useState(false);

    useEffect(() => {
        let active = true;

        setLoading(true);
        setRun(null);
        setError("");
        setPolling(false);

        researchService.get(project.id)
            .then(data => {
                if (!active) return;

                setRun(data);

                setPolling(
                    ["queued", "running"].includes(
                        data.status
                    )
                );
            })
            .catch(error => {
                if (
                    active &&
                    error.response?.status !== 404
                ) {
                    setError(
                        getErrorMessage(error)
                    );
                }
            })
            .finally(() => {
                if (active) setLoading(false);
            });

        return () => {
            active = false;
        };

    }, [project.id]);

    useEffect(() => {
        if (!polling) return;

        let active = true;
        let timer;

        const poll = async () => {
            try {
                const data =
                    await researchService.get(
                        project.id
                    );

                if (!active) return;

                setRun(data);
                setError("");

                if (
                    ["review", "failed"].includes(
                        data.status
                    )
                ) {
                    setPolling(false);
                    return;
                }

            } catch (error) {
                if (!active) return;

                setError(getErrorMessage(error));

                if (
                    [401, 403, 404].includes(
                        error.response?.status
                    )
                ) {
                    setPolling(false);
                    return;
                }
            }

            if (active) {
                timer = setTimeout(poll, 4000);
            }
        };

        poll();

        return () => {
            active = false;
            clearTimeout(timer);
        };

    }, [polling, project.id]);

    const start = async () => {
        if (!consent || starting || polling) {
            return;
        }

        setStarting(true);
        setError("");

        try {
            await researchService.start(
                project.id
            );

            setRun({
                status: "queued",
                progress: 0,
                events: []
            });

            setPolling(true);

        } catch (error) {
            setError(getErrorMessage(error));

        } finally {
            setStarting(false);
        }
    };

    const selectedAgents = agents.filter(
        agent => project.agents.includes(agent.id)
    );

    const getStatus = id => {
        const events = run?.events || [];

        const last = [...events]
            .reverse()
            .find(event => event.agent === id);

        return last?.status || "waiting";
    };

    const isRunning =
        polling ||
        ["queued", "running"].includes(
            run?.status
        );

    const progress = run?.progress || 0;

    return (
        <section className="live-research">

            <div className="live-header">
                <div>
                    <span className="live-eyebrow">
                        FOUNDERLENS INTELLIGENCE
                    </span>

                    <h2>Multi-Agent Research</h2>

                    <p>
                        Real evidence. Critical analysis.
                        Human-controlled decisions.
                    </p>
                </div>

                <span className="live-status">
                    <i className={
                        isRunning ? "active" : ""
                    } />

                    {run?.status || "Ready"}
                </span>
            </div>

            <div className="live-visual">
                <div className="live-orbit orbit-a" />
                <div className="live-orbit orbit-b" />
                <div className="live-orbit orbit-c" />

                <div className={
                    `live-core ${isRunning ? "running" : ""}`
                }>
                    <BrainCircuit
                        size={55}
                        strokeWidth={1}
                    />

                    <strong>{progress}%</strong>
                </div>

                {selectedAgents.map(
                    (agent, index) => {
                        const angle =
                            index * 360 /
                            selectedAgents.length - 90;

                        const Icon = agent.icon;

                        return (
                            <div
                                key={agent.id}
                                className={
                                    `live-node ${getStatus(agent.id)}`
                                }
                                title={agent.name}
                                style={{
                                    "--angle": `${angle}deg`,
                                    "--reverse": `${-angle}deg`
                                }}
                            >
                                <Icon size={21} />
                            </div>
                        );
                    }
                )}
            </div>

            <div
                className="live-progress"
                role="progressbar"
                aria-valuenow={progress}
                aria-valuemin={0}
                aria-valuemax={100}
                aria-label="Research progress"
            >
                <div style={{
                    width: `${progress}%`
                }} />
            </div>

            <div className="live-agent-list">
                {selectedAgents.map(agent => {
                    const status =
                        getStatus(agent.id);

                    const Icon = agent.icon;

                    return (
                        <div
                            className={
                                `live-agent-card ${status}`
                            }
                            key={agent.id}
                        >
                            <div className="live-agent-icon">
                                <Icon size={20} />
                            </div>

                            <div className="live-agent-info">
                                <strong>
                                    {agent.name}
                                </strong>

                                <small>{status}</small>
                            </div>

                            {status === "completed"
                                ? <CheckCircle2 size={18} />
                                : status === "running"
                                ? <LoaderCircle
                                    size={18}
                                    className="live-spinner"
                                />
                                : status === "failed"
                                ? <AlertCircle size={18} />
                                : <Circle size={15} />}
                        </div>
                    );
                })}
            </div>

            {!loading &&
                !isRunning &&
                (!run || run.status === "failed") && (
                    <div className="live-start-area">

                        <label className="live-consent">
                            <input
                                type="checkbox"
                                checked={consent}
                                onChange={event =>
                                    setConsent(
                                        event.target.checked
                                    )
                                }
                            />

                            <span>
                                I agree to send my startup
                                research inputs to external
                                AI and search providers.
                                I have excluded confidential
                                information.
                            </span>
                        </label>

                        <button
                            className="live-start-button"
                            disabled={!consent || starting}
                            onClick={start}
                        >
                            {starting
                                ? <LoaderCircle
                                    className="live-spinner"
                                    size={18}
                                />
                                : <Play size={18} />}

                            {starting
                                ? "Initializing..."
                                : "Launch AI Research"}
                        </button>
                    </div>
                )
            }

            {loading && (
                <p>Loading research history...</p>
            )}

            {error && (
                <div className="live-error">
                    <AlertCircle size={18} />
                    {error}
                </div>
            )}

            {run?.status === "failed" && (
                <div className="live-error">
                    {run.error}
                </div>
            )}

            {run?.status === "review" && (
                <div className="live-review">
                    <ShieldCheck size={28} />

                    <div>
                        <strong>
                            Human judgment required
                        </strong>

                        <p>
                            Research is ready for review.
                            No final decision has been made.
                        </p>
                    </div>
                </div>
            )}

            {/* Critical Intelligence Navigation */}
            {run?.status === "review" && (
                <Link
                    className="live-critical-button"
                    to={`/critical-thinking/${project.id}`}
                >
                    Explore Critical Intelligence

                    <ArrowRight size={19} />
                </Link>
            )}

            {/* Human Judgment Center Navigation */}
            {run?.status === "review" && (
                <Link
                    className="live-critical-button"
                    to={`/human-review/${project.id}`}
                >
                    Open Human Judgment Center

                    <ArrowRight size={19} />
                </Link>
            )}

            {run?.warnings?.map((warning, index) => (
                <div className="live-error" key={index}>
                    {warning}
                </div>
            ))}

            {run?.events?.length > 0 && (
                <div className="live-terminal">

                    <div className="live-terminal-header">
                        <span />
                        <span />
                        <span />

                        <strong>Execution logs</strong>
                    </div>

                    <div className="live-terminal-body">
                        {run.events.map((event, index) => (
                            <div
                                className="live-log"
                                key={index}
                            >
                                <time>
                                    {new Date(
                                        event.timestamp
                                    ).toLocaleTimeString()}
                                </time>

                                <span>
                                    [{event.agent}]
                                </span>

                                <p>{event.message}</p>
                            </div>
                        ))}
                    </div>
                </div>
            )}

            {run && (
                <div className="live-metrics">

                    <div>
                        <small>AI calls</small>
                        <strong>
                            {run.llmCalls ?? 0}
                        </strong>
                    </div>

                    <div>
                        <small>Web searches</small>
                        <strong>
                            {run.searchCalls ?? 0}
                        </strong>
                    </div>

                    <div>
                        <small>Execution time</small>
                        <strong>
                            {run.durationMs != null
                                ? `${(
                                    run.durationMs / 1000
                                ).toFixed(1)}s`
                                : "—"}
                        </strong>
                    </div>

                </div>
            )}

        </section>
    );
}
