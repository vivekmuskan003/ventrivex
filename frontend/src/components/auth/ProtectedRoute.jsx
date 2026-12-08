
import {
    Navigate,
    Outlet,
    useLocation
} from "react-router-dom";

import { Aperture } from "lucide-react";

import { useAuth } from "../../context/AuthContext";

import "../../styles/auth.css";

export default function ProtectedRoute() {
    const { user, loading } = useAuth();
    const location = useLocation();

    if (loading) {
        return (
            <div className="auth-loading-screen">
                <Aperture size={48} />
                <h3>FounderLens</h3>
                <p>Preparing your workspace...</p>
            </div>
        );
    }

    if (!user) {
        return (
            <Navigate
                to="/login"
                replace
                state={{ from: location.pathname }}
            />
        );
    }

    return <Outlet />;
}
