
import { useEffect, useState } from "react";

import {
    Link,
    useLocation
} from "react-router-dom";

import { motion } from "motion/react";

import {
    FolderOpen,
    Activity,
    FileCheck2,
    ShieldCheck,
    Plus,
    ArrowRight,
    Sparkles,
    Search,
    Trash2,
    Clock3,
    Lightbulb,
    Globe2,
    BrainCircuit,
    Fingerprint
} from "lucide-react";

import { useProjects } from "../context/ProjectContext";
import { useToast } from "../context/ToastContext";

import StatCard from "../components/ui/StatCard";

import {
    workspaceService
} from "../services/workspaceService";

import "../styles/dashboard.css";

export default function Dashboard() {
    const {
        projects,
        deleteProject,
        loading,
        error
    } = useProjects();

    const { notify } = useToast();

    const [search, setSearch] = useState("");

    const [filter, setFilter] = useState("all");

    const [statistics, setStatistics] = useState(null);

    const [statsError, setStatsError] = useState("");

    const location = useLocation();

    const projectsOnly = location.pathname === "/projects";

    useEffect(() => {
        let active = true;

        workspaceService.getWorkspace()
            .then(data => {
                if (active) {
                    setStatistics(data.statistics);
                    setStatsError("");
                }
            })
            .catch(() => {
                if (active) {
                    setStatsError(
                        "Workspace statistics unavailable."
                    );
                }
            });

        return () => {
            active = false;
        };
    }, [projects]);

    const filteredProjects = projects.filter((project) => {
        const matchesSearch = [
            project.name,
            project.description,
            project.industry
        ].some((value) =>
            String(value || "")
                .toLowerCase()
                .includes(search.toLowerCase())
        );

        const matchesFilter =
            filter === "all" || project.status === filter;

        return matchesSearch && matchesFilter;
    });

    const stats = [
        {
            icon: FolderOpen,
            label: "Total Projects",
            value: statistics?.totalProjects ?? "—",
            description: "Ideas in your workspace",
            color: "#a78bfa"
        },
        {
            icon: Activity,
            label: "Research Runs",
            value: statistics?.totalRuns ?? "—",
            description: "Research executions",
            color: "#38bdf8"
        },
        {
            icon: ShieldCheck,
            label: "Active Research",
            value: statistics?.activeRuns ?? "—",
            description: "Research currently running",
            color: "#34d399"
        },
        {
            icon: FileCheck2,
            label: "Finalized Reports",
            value: statistics?.totalReports ?? "—",
            description: "Completed validation reports",
            color: "#fbbf24"
        }
    ];

    const handleDelete = async (project) => {
        const confirmed = window.confirm(
            `Delete "${project.name}"? This cannot be undone.`
        );

        if (!confirmed) return;

        try {
            await deleteProject(project.id);

            notify("Project deleted.", "success");

        } catch (error) {
            const message =
                error.response?.data?.message ||
                "Something went wrong.";

            notify(message, "error");

            window.alert(
                error.response?.data?.message ||
                "Unable to delete the project."
            );
        }
    };

    if (loading) {
        return (
            <div className="empty-projects">
                <h3>Loading your workspace...</h3>
                <p>Retrieving your research projects.</p>
            </div>
        );
    }

    if (error) {
        return (
            <div className="empty-projects">
                <h3>Unable to load projects</h3>

                <p>{error}</p>

                <button
                    className="primary-button"
                    onClick={() => window.location.reload()}
                >
                    Try again
                </button>
            </div>
        );
    }

    return (
        <div className="dashboard-page">
            <div className="dashboard-heading">
                <div>
                    <span className="workspace-eyebrow">
                        YOUR INTELLIGENCE WORKSPACE
                    </span>

                    <h1>
                        {projectsOnly
                            ? "My Projects"
                            : "Founder Dashboard"}
                    </h1>

                    <p>
                        Organize your ideas, explore evidence and
                        make informed decisions.
                    </p>
                </div>

                <Link
                    to="/studio"
                    className="primary-button"
                >
                    <Plus size={18} />
                    New project
                </Link>
            </div>

            {!projectsOnly && (
                <>
                    <motion.section
                        className="dashboard-banner"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                    >
                        <div className="banner-grid" />

                        <div className="banner-orbit orbit-one" />

                        <div className="banner-orbit orbit-two" />

                        <div className="banner-orbit orbit-three" />

                        <div className="banner-content">
                            <span className="banner-label">
                                <Sparkles size={15} />
                                THE FOUNDER'S ADVANTAGE
                            </span>

                            <h2>
                                Your next idea deserves
                                <br />

                                <span className="gradient-text">
                                    better evidence.
                                </span>
                            </h2>

                            <p>
                                Turn a startup hypothesis into a
                                structured research project.
                            </p>

                            <Link
                                to="/studio"
                                className="primary-button"
                            >
                                Open Idea Studio
                                <ArrowRight size={17} />
                            </Link>
                        </div>

                        <div className="banner-symbol">
                            <BrainCircuit
                                size={100}
                                strokeWidth={0.7}
                            />
                        </div>
                    </motion.section>

                    {statsError && (
                        <div className="fl-error-message">
                            {statsError}
                        </div>
                    )}

                    <div className="stats-grid">
                        {stats.map((stat, index) => (
                            <StatCard
                                key={stat.label}
                                {...stat}
                                index={index}
                            />
                        ))}
                    </div>
                </>
            )}

            <section className="projects-section">
                <div className="dashboard-section-heading">
                    <div>
                        <h2>
                            {projectsOnly
                                ? "All projects"
                                : "Recent projects"}
                        </h2>

                        <p>
                            Continue exploring your startup ideas.
                        </p>
                    </div>

                    <div className="project-controls">
                        <div className="project-search">
                            <Search size={17} />

                            <input
                                type="search"
                                placeholder="Search projects..."
                                aria-label="Search projects"
                                value={search}
                                onChange={(event) =>
                                    setSearch(event.target.value)
                                }
                            />
                        </div>

                        <select
                            className="project-filter"
                            value={filter}
                            aria-label="Filter projects"
                            onChange={(event) =>
                                setFilter(event.target.value)
                            }
                        >
                            <option value="all">
                                All statuses
                            </option>

                            <option value="draft">
                                Draft
                            </option>

                            <option value="researching">
                                Researching
                            </option>

                            <option value="review">
                                Human review
                            </option>

                            <option value="completed">
                                Completed
                            </option>
                        </select>
                    </div>
                </div>

                {filteredProjects.length === 0 ? (
                    <div className="empty-projects">
                        <div className="empty-project-icon">
                            <FolderOpen
                                size={36}
                                strokeWidth={1.3}
                            />
                        </div>

                        <h3>
                            {projects.length === 0
                                ? "Your journey starts here"
                                : "No matching projects"}
                        </h3>

                        <p>
                            {projects.length === 0
                                ? "Create your first project and start turning assumptions into research questions."
                                : "Try changing your search or filter."}
                        </p>

                        {projects.length === 0 && (
                            <Link
                                to="/studio"
                                className="primary-button"
                            >
                                <Plus size={17} />
                                Create your first project
                            </Link>
                        )}
                    </div>
                ) : (
                    <div className="project-grid">
                        {filteredProjects.map((project) => (
                            <motion.article
                                layout
                                key={project.id}
                                className="project-card"
                            >
                                <div className="project-card-top">
                                    <div className="project-card-icon">
                                        <Lightbulb size={23} />
                                    </div>

                                    <span
                                        className={`project-status ${project.status}`}
                                    >
                                        {project.status}
                                    </span>
                                </div>

                                <h3>{project.name}</h3>

                                <p className="project-description">
                                    {project.description}
                                </p>

                                <div className="project-industry">
                                    <Globe2 size={14} />
                                    {project.industry}
                                </div>

                                <div className="project-card-footer">
                                    <span>
                                        <Clock3 size={13} />

                                        {new Date(
                                            project.updatedAt
                                        ).toLocaleDateString()}
                                    </span>

                                    <div className="project-actions">
                                        <button
                                            className="delete-project"
                                            onClick={() =>
                                                handleDelete(project)
                                            }
                                            aria-label={`Delete ${project.name}`}
                                        >
                                            <Trash2 size={16} />
                                        </button>

                                        <Link
                                            to={`/research/${project.id}`}
                                            aria-label={`Open ${project.name}`}
                                        >
                                            <ArrowRight size={18} />
                                        </Link>
                                    </div>
                                </div>
                            </motion.article>
                        ))}
                    </div>
                )}
            </section>

            {!projectsOnly && (
                <section className="dashboard-principles">
                    <div>
                        <Globe2 size={24} />

                        <h3>Research broadly</h3>

                        <p>
                            Explore markets and alternatives.
                        </p>
                    </div>

                    <div>
                        <BrainCircuit size={24} />

                        <h3>Think critically</h3>

                        <p>
                            Challenge your strongest assumptions.
                        </p>
                    </div>

                    <div>
                        <Fingerprint size={24} />

                        <h3>Decide independently</h3>

                        <p>
                            Keep human judgment at the center.
                        </p>
                    </div>
                </section>
            )}
        </div>
    );
}
