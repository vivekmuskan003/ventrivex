
import { NavLink, Link } from "react-router-dom";

import {
    Aperture,
    LayoutDashboard,
    Lightbulb,
    FolderOpen,
    PanelLeftClose,
    PanelLeftOpen,
    ArrowUpRight,
    ShieldCheck,
    Plus,
    X
} from "lucide-react";

import { useProjects } from "../../context/ProjectContext";
import {History,FileCheck} from "lucide-react";

export default function Sidebar({
    collapsed,
    setCollapsed,
    mobileOpen,
    setMobileOpen
}) {
    const { projects } = useProjects();

    const navigation = [
        {
            name: "Overview",
            path: "/dashboard",
            icon: LayoutDashboard
        },
        {
            name: "Idea Studio",
            path: "/studio",
            icon: Lightbulb
        },
        {
            name: "My Projects",
            path: "/projects",
            icon: FolderOpen
        },
        {
            label: "Research History",
            path: "/history",
            icon: History
        },
        {
            label: "Validation Reports",
            path: "/reports",
            icon: FileCheck
        }
    ];

    const closeMobile = () => setMobileOpen(false);

    return (
        <>
            {mobileOpen && (
                <button
                    className="sidebar-overlay"
                    onClick={closeMobile}
                    aria-label="Close navigation"
                />
            )}

            <aside
                className={`workspace-sidebar
                    ${collapsed ? "collapsed" : ""}
                    ${mobileOpen ? "mobile-open" : ""}
                `}
            >
                <div className="sidebar-header">
                    <Link
                        to="/"
                        className="sidebar-brand"
                        aria-label="FounderLens home"
                    >
                        <div className="brand-icon">
                            <Aperture size={24} />
                        </div>

                        <span className="sidebar-brand-text">
                            Founder
                            <span className="brand-accent">
                                Lens
                            </span>
                        </span>
                    </Link>

                    <button
                        className="sidebar-mobile-close"
                        onClick={closeMobile}
                        aria-label="Close sidebar"
                    >
                        <X size={20} />
                    </button>
                </div>

                <div className="sidebar-content">
                    <Link
                        to="/studio"
                        className="sidebar-create"
                        onClick={closeMobile}
                        title="New project"
                    >
                        <Plus size={19} />
                        <span>New project</span>
                    </Link>

                    <div className="sidebar-group">
                        <p className="sidebar-label">
                            WORKSPACE
                        </p>

                        {navigation.map(
                            ({ name, path, icon: Icon }) => (
                                <NavLink
                                    key={path}
                                    to={path}
                                    title={name}
                                    onClick={closeMobile}
                                    className={({ isActive }) =>
                                        `sidebar-link ${
                                            isActive ? "active" : ""
                                        }`
                                    }
                                >
                                    <Icon size={19} />
                                    <span>{name}</span>
                                </NavLink>
                            )
                        )}
                    </div>

                    <div className="sidebar-group">
                        <p className="sidebar-label">
                            RECENT PROJECTS
                        </p>

                        {projects.length === 0 && (
                            <p className="sidebar-empty">
                                No projects yet
                            </p>
                        )}

                        {projects.slice(0, 5).map((project) => (
                            <NavLink
                                key={project.id}
                                to={`/research/${project.id}`}
                                title={project.name}
                                onClick={closeMobile}
                                className={({ isActive }) =>
                                    `sidebar-link recent-link ${
                                        isActive ? "active" : ""
                                    }`
                                }
                            >
                                <span className="project-dot" />
                                <span>{project.name}</span>
                            </NavLink>
                        ))}
                    </div>
                </div>

                <div className="sidebar-bottom">
                    <div className="sidebar-principle">
                        <ShieldCheck size={19} />

                        <div>
                            <strong>Human-first AI</strong>
                            <small>
                                You remain in control.
                            </small>
                        </div>
                    </div>

                    <Link
                        to="/"
                        className="sidebar-link"
                        title="Back to website"
                    >
                        <ArrowUpRight size={19} />
                        <span>Back to website</span>
                    </Link>

                    <button
                        className="sidebar-collapse"
                        onClick={() => setCollapsed(!collapsed)}
                        aria-label={
                            collapsed
                                ? "Expand sidebar"
                                : "Collapse sidebar"
                        }
                    >
                        {collapsed
                            ? <PanelLeftOpen size={19} />
                            : <PanelLeftClose size={19} />
                        }

                        <span>Collapse sidebar</span>
                    </button>
                </div>
            </aside>
        </>
    );
}
