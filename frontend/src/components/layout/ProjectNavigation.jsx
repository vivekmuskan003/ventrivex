import { NavLink } from "react-router-dom";

import {
    Lightbulb,
    Network,
    BrainCircuit,
    UsersRound,
    GitBranch,
    Fingerprint,
    FileCheck
} from "lucide-react";

export default function ProjectNavigation({ id }) {
    const steps = [
        {
            title: "Idea",
            path: `/projects/${id}/edit`,
            icon: Lightbulb
        },
        {
            title: "Research",
            path: `/research/${id}`,
            icon: Network
        },
        {
            title: "Intelligence",
            path: `/critical-thinking/${id}`,
            icon: BrainCircuit
        },
        {
            title: "Boardroom",
            path: `/boardroom/${id}`,
            icon: UsersRound
        },
        {
            title: "Evidence DNA",
            path: `/evidence-dna/${id}`,
            icon: GitBranch
        },
        {
            title: "Human Review",
            path: `/human-review/${id}`,
            icon: Fingerprint
        },
        {
            title: "Report",
            path: `/report/${id}`,
            icon: FileCheck
        }
    ];

    return (
        <nav
            className="fl-project-navigation"
            aria-label="Project workflow"
        >
            {steps.map(step => {
                const Icon = step.icon;

                return (
                    <NavLink
                        key={step.path}
                        to={step.path}
                        className={({ isActive }) =>
                            `fl-project-step ${
                                isActive ? "active" : ""
                            }`
                        }
                    >
                        <Icon size={19} />

                        <span>{step.title}</span>
                    </NavLink>
                );
            })}
        </nav>
    );
}