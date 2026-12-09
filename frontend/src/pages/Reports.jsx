
import { useEffect, useState } from "react";

import { Link } from "react-router-dom";

import {
    FileCheck,
    ShieldCheck,
    ArrowUpRight,
    Search
} from "lucide-react";

import {
    workspaceService
} from "../services/workspaceService";

import Skeleton from "../components/ui/Skeleton";

import PageTransition
    from "../components/ui/PageTransition";

const labels = {
    proceed: "Proceed",
    "validate-further": "Validate further",
    pivot: "Pivot",
    pause: "Pause"
};

export default function Reports() {
    const [reports, setReports] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [search, setSearch] = useState("");

    useEffect(() => {
        let active = true;

        workspaceService.getReports()
            .then(data => {
                if (active) setReports(data);
            })
            .catch(error => {
                if (active) {
                    setError(
                        error.response?.data?.message ||
                        "Unable to load reports."
                    );
                }
            })
            .finally(() => {
                if (active) setLoading(false);
            });

        return () => {
            active = false;
        };
    }, []);

    const filtered = reports.filter(item =>
        (
            item.report?.title ||
            item.project?.name ||
            ""
        ).toLowerCase().includes(search.toLowerCase())
    );

    return (
        <PageTransition>
            <main className="fl-library-page">
                <header className="fl-library-header">
                    <span className="fl-eyebrow">
                        <FileCheck size={16} />
                        INTELLIGENCE ARCHIVE
                    </span>

                    <h1>Your validation reports.</h1>

                    <p>
                        Evidence-backed research.
                        Human-reviewed decisions.
                    </p>
                </header>

                <div className="fl-library-filters">
                    <div className="fl-search-field">
                        <Search size={18} />

                        <input
                            aria-label="Search reports"
                            placeholder="Search reports..."
                            value={search}
                            onChange={event =>
                                setSearch(event.target.value)
                            }
                        />
                    </div>
                </div>

                {loading ? (
                    <Skeleton count={3} height={220} />
                ) : error ? (
                    <div className="fl-error-message">
                        {error}
                    </div>
                ) : (
                    <div className="fl-reports-grid">
                        {filtered.map(item => {
                            const summary =
                                item.report?.executiveSummary || {};

                            return (
                                <article
                                    className="fl-report-card"
                                    key={item._id}
                                >
                                    <div className="fl-report-card-top">
                                        <div className="fl-card-icon">
                                            <FileCheck size={27} />
                                        </div>

                                        <ShieldCheck
                                            size={23}
                                            color="#34d399"
                                        />
                                    </div>

                                    <h2>
                                        {item.report?.title ||
                                            item.project.name}
                                    </h2>

                                    <p>
                                        {new Date(
                                            item.finalizedAt
                                        ).toLocaleDateString()}
                                    </p>

                                    <div className="fl-report-counts">
                                        <div>
                                            <strong>
                                                {summary.accepted ?? "—"}
                                            </strong>

                                            <span>Accepted</span>
                                        </div>

                                        <div>
                                            <strong>
                                                {summary.challenged ?? "—"}
                                            </strong>

                                            <span>Challenged</span>
                                        </div>

                                        <div>
                                            <strong>
                                                {summary.rejected ?? "—"}
                                            </strong>

                                            <span>Rejected</span>
                                        </div>
                                    </div>

                                    <div className="fl-report-decision">
                                        <small>FOUNDER DECISION</small>

                                        <strong>
                                            {labels[item.founderDecision]}
                                        </strong>
                                    </div>

                                    <Link
                                        className="fl-report-open"
                                        to={`/reports/${item._id}`}
                                    >
                                        View report

                                        <ArrowUpRight size={18} />
                                    </Link>
                                </article>
                            );
                        })}

                        {!filtered.length && (
                            <div className="fl-empty">
                                <FileCheck size={45} />

                                <h3>No finalized reports found</h3>

                                <p>
                                    Complete research and human
                                    review to unlock your first report.
                                </p>

                                <Link to="/projects">
                                    Explore projects
                                </Link>
                            </div>
                        )}
                    </div>
                )}
            </main>
        </PageTransition>
    );
}
