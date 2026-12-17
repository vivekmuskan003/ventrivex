
import {
    BrowserRouter,
    Routes,
    Route,
    Link
} from "react-router-dom";

import Landing from "./pages/Landing";
import Dashboard from "./pages/Dashboard";
import IdeaStudio from "./pages/IdeaStudio";
import Research from "./pages/Research";
import CriticalThinking from "./pages/CriticalThinking";
import HumanReview from "./pages/HumanReview";
import Boardroom from "./pages/Boardroom";
import EvidenceDNA from "./pages/EvidenceDNA";
import Report from "./pages/Report";

import ResearchHistory from "./pages/ResearchHistory";
import Reports from "./pages/Reports";
import EditProject from "./pages/EditProject";

import Login from "./pages/Login";
import Register from "./pages/Register";

import WorkspaceLayout from "./components/layout/WorkspaceLayout";
import ProtectedRoute from "./components/auth/ProtectedRoute";

import ErrorBoundary from "./components/ui/ErrorBoundary";

import { AuthProvider } from "./context/AuthContext";
import { ProjectProvider } from "./context/ProjectContext";
import { ToastProvider } from "./context/ToastContext";

import "./styles/integration.css";

export default function App() {
    return (
        <ErrorBoundary>
            <ToastProvider>
                <BrowserRouter>
                    <AuthProvider>
                        <ProjectProvider>
                            <Routes>

                                {/* PUBLIC ROUTES */}

                                <Route
                                    path="/"
                                    element={<Landing />}
                                />

                                <Route
                                    path="/login"
                                    element={<Login />}
                                />

                                <Route
                                    path="/register"
                                    element={<Register />}
                                />

                                {/* PROTECTED WORKSPACE ROUTES */}

                                <Route element={<ProtectedRoute />}>
                                    <Route element={<WorkspaceLayout />}>

                                        <Route
                                            path="/dashboard"
                                            element={<Dashboard />}
                                        />

                                        <Route
                                            path="/projects"
                                            element={<Dashboard />}
                                        />

                                        <Route
                                            path="/studio"
                                            element={<IdeaStudio />}
                                        />

                                        <Route
                                            path="/research/:id"
                                            element={<Research />}
                                        />

                                        <Route
                                            path="/critical-thinking/:id"
                                            element={<CriticalThinking />}
                                        />

                                        <Route
                                            path="/human-review/:id"
                                            element={<HumanReview />}
                                        />

                                        <Route
                                            path="/boardroom/:id"
                                            element={<Boardroom />}
                                        />

                                        <Route
                                            path="/evidence-dna/:id"
                                            element={<EvidenceDNA />}
                                        />

                                        <Route
                                            path="/report/:id"
                                            element={<Report />}
                                        />

                                        {/* RESEARCH HISTORY */}

                                        <Route
                                            path="/history"
                                            element={<ResearchHistory />}
                                        />

                                        {/* ARCHIVED REPORTS */}

                                        <Route
                                            path="/reports"
                                            element={<Reports />}
                                        />

                                        <Route
                                            path="/reports/:id"
                                            element={<Report />}
                                        />

                                        {/* EDIT PROJECT */}

                                        <Route
                                            path="/projects/:id/edit"
                                            element={<EditProject />}
                                        />

                                    </Route>
                                </Route>

                                {/* 404 ROUTE */}

                                <Route
                                    path="*"
                                    element={
                                        <div className="auth-loading-screen">
                                            <h1>404</h1>

                                            <p>Page not found</p>

                                            <Link
                                                to="/"
                                                className="primary-button"
                                            >
                                                Return home
                                            </Link>
                                        </div>
                                    }
                                />

                            </Routes>
                        </ProjectProvider>
                    </AuthProvider>
                </BrowserRouter>
            </ToastProvider>
        </ErrorBoundary>
    );
}
