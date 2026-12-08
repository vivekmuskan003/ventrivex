import { BrowserRouter, Routes, Route, Link } from "react-router-dom";

import Landing from "./pages/Landing";
import Dashboard from "./pages/Dashboard";
import IdeaStudio from "./pages/IdeaStudio";
import Research from "./pages/Research";
import CriticalThinking from "./pages/CriticalThinking";

import Login from "./pages/Login";
import Register from "./pages/Register";

import WorkspaceLayout from "./components/layout/WorkspaceLayout";
import ProtectedRoute from "./components/auth/ProtectedRoute";

import { AuthProvider } from "./context/AuthContext";
import { ProjectProvider } from "./context/ProjectContext";

export default function App() {
    return (
        <BrowserRouter>
            <AuthProvider>
                <ProjectProvider>
                    <Routes>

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

                            </Route>
                        </Route>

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
    );
}
