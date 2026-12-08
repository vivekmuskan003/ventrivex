
import { useState } from "react";

import {
    ShieldAlert,
    ArrowUpRight
} from "lucide-react";

export default function RiskMatrix({
    risks = [],
    sources = []
}) {
    const [filter, setFilter] = useState("all");
    const [basis, setBasis] = useState("all");

    const levels = ["high", "medium", "low"];

    const filtered = risks.filter(
        risk =>
            (filter === "all" ||
                risk.severity === filter) &&
            (basis === "all" ||
                risk.evidenceBasis === basis)
    );

    return (
        <div>
            <div className="ct-risk-matrix">
                <div />

                <span>Hypothesis</span>
                <span>Source cited</span>

                {levels.map(level => (
                    <div
                        className="ct-matrix-row"
                        key={level}
                    >
                        <span className="ct-level">
                            {level}
                        </span>

                        {["hypothesis", "cited"].map(
                            evidenceBasis => (
                                <button
                                    key={evidenceBasis}

                                    className={
                                        `ct-matrix-cell ${level}`
                                    }

                                    onClick={() => {
                                        setFilter(level);
                                        setBasis(evidenceBasis);
                                    }}
                                >
                                    {
                                        risks.filter(
                                            risk =>
                                                risk.severity === level &&
                                                risk.evidenceBasis === evidenceBasis
                                        ).length
                                    }
                                </button>
                            )
                        )}
                    </div>
                ))}
            </div>

            <div className="ct-filters">
                {["all", ...levels].map(level => (
                    <button
                        key={level}

                        className={
                            filter === level
                                ? "active"
                                : ""
                        }

                        onClick={() => {
                            setFilter(level);
                            setBasis("all");
                        }}
                    >
                        {level}
                    </button>
                ))}
            </div>

            <div className="ct-risk-list">
                {filtered.map(risk => (
                    <article
                        className={`ct-risk-card ${risk.severity}`}
                        key={risk.id}
                    >
                        <div className="ct-risk-heading">
                            <ShieldAlert size={20} />

                            <h4>{risk.assumption}</h4>

                            <span>
                                {risk.severity}
                            </span>
                        </div>

                        <p>{risk.description}</p>

                        <small>
                            {risk.evidenceBasis === "cited"
                                ? "Sources cited; support requires review"
                                : "Unvalidated hypothesis"}
                        </small>

                        {risk.sourceIds.map(id => {
                            const source = sources.find(
                                item => item.id === id
                            );

                            return source && (
                                <a
                                    className="ct-source-link"
                                    key={id}
                                    href={source.url}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                >
                                    {source.title}

                                    <ArrowUpRight size={14} />
                                </a>
                            );
                        })}
                    </article>
                ))}

                {!filtered.length && (
                    <p>No risks in this category.</p>
                )}
            </div>

            <small className="ct-disclaimer">
                Severity represents AI-assessed priority,
                not a measured probability of failure.
            </small>
        </div>
    );
}
