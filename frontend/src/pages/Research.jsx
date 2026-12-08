import { Link, useParams } from "react-router-dom";
import { motion } from "motion/react";
import {
    ArrowLeft,
    Globe2,
    Search,
    Users,
    BrainCircuit,
    ShieldCheck,
    Fingerprint,
    Clock3,
    Sparkles
} from "lucide-react";

import { useProjects } from "../context/ProjectContext";
import LiveResearch from "../components/agents/LiveResearch";

const agentDetails = {
    market: {
        name: "Market Intelligence",
        icon: Globe2
    },
    competitor: {
        name: "Competitor Discovery",
        icon: Search
    },
    customer: {
        name: "Customer Research",
        icon: Users
    },
    critic: {
        name: "Devil's Advocate",
        icon: BrainCircuit
    },
    evidence: {
        name: "Evidence Verification",
        icon: ShieldCheck
    }
};

export default function Research() {
    const { id } = useParams();
    const { getProject, loading, error } = useProjects();

    const project = getProject(id);

    if (loading) {
        return (
            <div className="empty-projects">
                <h3>Loading research project...</h3>
            </div>
        );
    }

    if (error) {
        return (
            <div className="empty-projects">
                <h3>Unable to load project</h3>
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

    if (!project) {
        return (
            <div className="empty-projects">
                <h3>Project not found</h3>
                <p>
                    This project may have been deleted or
                    created in another browser.
                </p>

                <Link
                    to="/dashboard"
                    className="primary-button"
                >
                    Back to dashboard
                </Link>
            </div>
        );
    }

    return (
        <div className="research-page">

            <Link
                to="/dashboard"
                className="research-back"
            >
                <ArrowLeft size={16} />
                Back to dashboard
            </Link>

            <div className="dashboard-heading">
                <div>
                    <span className="workspace-eyebrow">
                        RESEARCH WORKSPACE
                    </span>

                    <h1>{project.name}</h1>

                    <p>{project.description}</p>
                </div>

                <span className={`project-status ${project.status}`}>
                    {project.status}
                </span>
            </div>

            {/* Live AI Research */}
            <LiveResearch
                key={project.id}
                project={project}
            />

            <h2 className="research-section-title">
                Your research agents
            </h2>

            <div className="research-agent-grid">
                {project.agents.map((id, index) => {
                    const agent = agentDetails[id];

                    if (!agent) return null;

                    const Icon = agent.icon;

                    return (
                        <motion.article
                            className="research-agent-card"
                            key={id}
                            initial={{ opacity: 0, y: 15 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: index * 0.07 }}
                        >
                            <div className="agent-option-icon">
                                <Icon size={24} />
                            </div>

                            <h3>{agent.name}</h3>

                            <span>
                                <Clock3 size={13} />
                                Awaiting execution
                            </span>
                        </motion.article>
                    );
                })}
            </div>

            <h2 className="research-section-title">
                Assumptions to investigate
            </h2>

            <div className="assumption-list">
                {project.assumptions.map((item, index) => (
                    <div
                        className="assumption-item"
                        key={index}
                    >
                        <span>{index + 1}</span>
                        <p>{item}</p>
                        <Clock3 size={16} color="#85859b" />
                    </div>
                ))}
            </div>

            <div className="research-human-gate">
                <Fingerprint size={30} />

                <div>
                    <h3>Human judgment checkpoint</h3>

                    <p>
                        The final report will remain unavailable
                        until the research is completed and
                        reviewed by the founder.
                    </p>
                </div>

                <span>Pending research</span>
            </div>

        </div>
    );
}
