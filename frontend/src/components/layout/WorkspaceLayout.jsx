
import { useState } from "react";
import { Outlet, Link, useLocation } from "react-router-dom";
import { useNavigate } from "react-router-dom";
import { LogOut } from "lucide-react";
import { useAuth } from "../../context/AuthContext";

import {
    Menu,
    ChevronRight,
    Sparkles
} from "lucide-react";

import Sidebar from "./Sidebar";

import "../../styles/workspace.css";

export default function WorkspaceLayout() {
    const { user, logout } = useAuth();
    const navigate = useNavigate();

    const handleLogout = async () => {
        try {
            await logout();

            navigate("/login", {
                replace: true
            });
        } catch {
            window.alert("Unable to log out. Please try again.");
        }
    };
    const [collapsed, setCollapsed] = useState(false);
    const [mobileOpen, setMobileOpen] = useState(false);

    const location = useLocation();

    const pageNames = {
        "/dashboard": "Overview",
        "/studio": "Idea Studio",
        "/projects": "My Projects"
    };

    const pageName =
        pageNames[location.pathname] || "Research Workspace";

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
                    <Outlet />
                </main>
            </div>
        </div>
    );
}
