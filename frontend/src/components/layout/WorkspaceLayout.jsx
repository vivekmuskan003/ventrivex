
import { useState } from "react";

import {
    Outlet,
    Link,
    useLocation,
    useNavigate
} from "react-router-dom";

import {
    LogOut,
    Menu,
    ChevronRight
} from "lucide-react";

import { useAuth } from "../../context/AuthContext";

import Sidebar from "./Sidebar";
import CommandPalette from "./CommandPalette";
import ProjectNavigation from "./ProjectNavigation";

import PageTransition from "../ui/PageTransition";

import "../../styles/workspace.css";

export default function WorkspaceLayout() {
    const { user, logout } = useAuth();

    const navigate = useNavigate();

    const location = useLocation();

    const [collapsed, setCollapsed] = useState(false);

    const [mobileOpen, setMobileOpen] = useState(false);

    const handleLogout = async () => {
        try {
            await logout();

            navigate("/login", {
                replace: true
            });
        } catch {
            window.alert(
                "Unable to log out. Please try again."
            );
        }
    };

    const projectMatch = location.pathname.match(
        /^\/(?:research|critical-thinking|boardroom|evidence-dna|human-review|report)\/([^/]+)\/?$/
    );

    const editMatch = location.pathname.match(
        /^\/projects\/([^/]+)\/edit\/?$/
    );

    const projectId =
        projectMatch?.[1] ||
        editMatch?.[1] ||
        null;

    const pageNames = {
        "/dashboard": "Overview",
        "/studio": "Idea Studio",
        "/projects": "My Projects",
        "/history": "Research History",
        "/reports": "Archived Reports",
        "/boardroom": "AI Boardroom",
        "/evidence-dna": "Evidence DNA"
    };

    const pageName =
        pageNames[location.pathname] ||
        pageNames[`/${location.pathname.split("/")[1]}`] ||
        "Research Workspace";

    return (
        <div
            className={`workspace-shell ${
                collapsed ? "sidebar-collapsed" : ""
            }`}
        >
            <Sidebar
                collapsed={collapsed}
                setCollapsed={setCollapsed}
                mobileOpen={mobileOpen}
                setMobileOpen={setMobileOpen}
            />

            <div className="workspace-main">
                <header className="workspace-header">
                    <div className="workspace-breadcrumb">
                        <button
                            className="workspace-menu"
                            onClick={() => setMobileOpen(true)}
                            aria-label="Open navigation"
                        >
                            <Menu size={23} />
                        </button>

                        <Link to="/dashboard">
                            Workspace
                        </Link>

                        <ChevronRight size={15} />

                        <span>{pageName}</span>
                    </div>

                    <div className="workspace-header-right">
                        <CommandPalette />

                        <div className="workspace-user">
                            <div
                                className="workspace-avatar"
                                title={user?.name}
                            >
                                {user?.name?.charAt(0).toUpperCase()}
                            </div>

                            <div className="workspace-user-details">
                                <strong>{user?.name}</strong>
                                <small>Founder</small>
                            </div>

                            <button
                                className="workspace-logout"
                                onClick={handleLogout}
                                title="Sign out"
                                aria-label="Sign out"
                            >
                                <LogOut size={18} />
                            </button>
                        </div>

                        <div
                            className="workspace-avatar"
                            title="Local workspace"
                        >
                            F
                        </div>
                    </div>
                </header>

                <main className="workspace-content">
                    <>
                        {projectId && (
                            <ProjectNavigation
                                id={projectId}
                            />
                        )}

                        <PageTransition
                            key={location.pathname}
                        >
                            <Outlet />
                        </PageTransition>
                    </>
                </main>
            </div>
        </div>
    );
}
