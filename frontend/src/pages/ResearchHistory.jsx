
import { useEffect, useState } from "react";

import {
    Link,
    useSearchParams
} from "react-router-dom";

import {
    History,
    Network,
    ArrowUpRight,
    CalendarDays,
    ShieldCheck,
    Search
} from "lucide-react";

import {
    workspaceService
} from "../services/workspaceService";

import Skeleton from "../components/ui/Skeleton";

import PageTransition
    from "../components/ui/PageTransition";

export default function ResearchHistory() {
    const [params] = useSearchParams();

    const projectId = params.get("projectId");

    const [runs, setRuns] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [search, setSearch] = useState("");
    const [filter, setFilter] = useState("all");

    useEffect(() => {
        let active = true;

        setLoading(true);
        setError("");

        workspaceService.getHistory(projectId)
            .then(data => {
                if (active) setRuns(data);
            })
            .catch(error => {
                if (active) {
                    setError(
                        error.response?.data?.message ||
                        "Unable to load research history."
                    );
                }
            })
            .finally(() => {
                if (active) setLoading(false);
            });

        return () => {
            active = false;
        };
    }, [projectId]);

    const filtered = runs.filter(run => {
        const matchesSearch = (
            run.project?.name || ""
        ).toLowerCase().includes(search.toLowerCase());

        const matchesFilter =
            filter === "all" ||
            run.status === filter ||
            (filter === "reviewed" && run.humanReviewed);

        return matchesSearch && matchesFilter;
    });

    return (
        <PageTransition>
            <main className="fl-library-page">
                <header className="fl-library-header">
                    <span className="fl-eyebrow">
                        <History size={16} />
                        RESEARCH ARCHIVE
                    </span>

                    <h1>Research history</h1>

                    <p>
                        Track your research activity and
                        revisit previous startup investigations.
                    </p>
                </header>

                <div className="fl-library-filters">
                    <div className="fl-search-field">
                        <Search size={18} />

                        <input
                            placeholder="Search projects..."
                            aria-label="Search research history"
                            value={search}
                            onChange={event =>
                                setSearch(event.target.value)
                            }
                        />
                    </div>

                    <select
                        aria-label="Filter research status"
                        value={filter}
                        onChange={event =>
                            setFilter(event.target.value)
                        }
                    >
                        <option value="all">All runs</option>
                        <option value="running">Running</option>
                        <option value="review">Awaiting review</option>
                        <option value="reviewed">Human reviewed</option>
                        <option value="failed">Failed</option>
                    </select>
                </div>

                {loading ? (
                    <Skeleton count={4} height={105} />
                ) : error ? (
                    <div className="fl-error-message">
                        {error}
                    </div>
                ) : (
                    <div className="fl-history-list">
                        {filtered.map(run => (
                            <article
                                className="fl-history-card"
                                key={run._id}
                            >
                                <div className="fl-card-icon">
                                    <Network size={24} />
                                </div>

                                <div className="fl-history-info">
                                    <h3>{run.project.name}</h3>

                                    <p>
                                        <CalendarDays size={14} />

                                        {new Date(
                                            run.createdAt
                                        ).toLocaleString()}
                                    </p>

                                    <small>
                                        Run: {run._id}
                                    </small>
                                </div>

                                <span className={
                                    `fl-status ${run.status}`
                                }>
                                    {run.status}
                                </span>

                                {run.humanReviewed && (
                                    <span className="fl-reviewed">
                                        <ShieldCheck size={17} />
                                        Reviewed
                                    </span>
                                )}

                                <Link
                                    className="fl-icon-link"
                                    aria-label="Open current project"
                                    title="Open current project"
                                    to={
                                        `/research/${run.project._id}`
                                    }
                                >
                                    <ArrowUpRight size={20} />
                                </Link>
                            </article>
                        ))}

                        {!filtered.length && (
                            <div className="fl-empty">
                                <History size={42} />

                                <h3>No research runs found</h3>

                                <p>
                                    Start researching a startup
                                    idea to build your history.
                                </p>

                                <Link to="/projects">
                                    Browse projects
                                </Link>
                            </div>
                        )}
                    </div>
                )}
            </main>
        </PageTransition>
    );
}
