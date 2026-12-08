
import { useState } from "react";

import {
    Search,
    ChevronDown,
    ExternalLink,
    ShieldCheck,
    ShieldAlert,
    CircleHelp
} from "lucide-react";

import { AnimatePresence, motion } from "motion/react";

const statusIcons = {
    supported: ShieldCheck,
    contradicted: ShieldAlert,
    insufficient: CircleHelp
};

export default function EvidenceExplorer({
    findings = [],
    sources = []
}) {
    const [query, setQuery] = useState("");
    const [filter, setFilter] = useState("all");
    const [expanded, setExpanded] = useState(null);

    const filtered = findings.filter(finding => {
        const matchesQuery = [
            finding.claim,
            finding.rationale,
            finding.agent
        ].join(" ").toLowerCase().includes(
            query.toLowerCase()
        );

        return matchesQuery &&
            (
                filter === "all" ||
                finding.evidenceStatus === filter
            );
    });

    return (
        <div className="ct-evidence">
            <div className="ct-search">
                <Search size={18} />

                <input
                    value={query}

                    onChange={event =>
                        setQuery(event.target.value)
                    }

                    placeholder="Search claims and evidence..."
                    aria-label="Search evidence"
                />
            </div>

            <div className="ct-filters">
                {[
                    "all",
                    "supported",
                    "contradicted",
                    "insufficient"
                ].map(status => (
                    <button
                        key={status}

                        className={
                            filter === status
                                ? "active"
                                : ""
                        }

                        onClick={() => setFilter(status)}
                    >
                        {status}
                    </button>
                ))}
            </div>

            <div className="ct-evidence-list">
                {filtered.map(finding => {
                    const Icon =
                        statusIcons[finding.evidenceStatus]
                        || CircleHelp;

                    const open = expanded === finding.id;

                    const linkedSources = sources.filter(
                        source =>
                            finding.sourceIds?.includes(
                                source.id
                            )
                    );

                    return (
                        <article
                            key={finding.id}

                            className={
                                `ct-evidence-card ${finding.evidenceStatus}`
                            }
                        >
                            <button
                                className="ct-evidence-header"

                                aria-expanded={open}

                                onClick={() =>
                                    setExpanded(
                                        open
                                            ? null
                                            : finding.id
                                    )
                                }
                            >
                                <Icon
                                    size={22}
                                    className="ct-evidence-icon"
                                />

                                <div>
                                    <small>
                                        {finding.agent}
                                    </small>

                                    <h4>{finding.claim}</h4>

                                    <span className="ct-status">
                                        {finding.evidenceStatus}
                                    </span>
                                </div>

                                <ChevronDown
                                    size={18}

                                    style={{
                                        transform: open
                                            ? "rotate(180deg)"
                                            : "rotate(0deg)"
                                    }}
                                />
                            </button>

                            <AnimatePresence initial={false}>
                                {open && (
                                    <motion.div
                                        initial={{
                                            height: 0,
                                            opacity: 0
                                        }}

                                        animate={{
                                            height: "auto",
                                            opacity: 1
                                        }}

                                        exit={{
                                            height: 0,
                                            opacity: 0
                                        }}

                                        className="ct-evidence-body"
                                    >
                                        <h4>Agent reasoning</h4>

                                        <p>{finding.rationale}</p>

                                        <h4>
                                            Verification reasoning
                                        </h4>

                                        <p>
                                            {
                                                finding
                                                .verificationReason
                                            }
                                        </p>

                                        <h4>Retrieved sources</h4>

                                        {linkedSources.map(source => (
                                            <div
                                                className="ct-source"
                                                key={source.id}
                                            >
                                                <small>
                                                    {source.publisher}
                                                </small>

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

                                                <small>
                                                    Retrieved: {
                                                        new Date(
                                                            source.retrievedAt
                                                        ).toLocaleDateString()
                                                    }
                                                </small>
                                            </div>
                                        ))}

                                        {!linkedSources.length && (
                                            <p>
                                                No supporting source
                                                is available.
                                            </p>
                                        )}
                                    </motion.div>
                                )}
                            </AnimatePresence>
                        </article>
                    );
                })}

                {!filtered.length && (
                    <p>No matching evidence found.</p>
                )}
            </div>
        </div>
    );
}
