
import {
    Navigate,
    Outlet,
    useLocation
} from "react-router-dom";

import BrandLogo from "../ui/BrandLogo";

import { useAuth } from "../../context/AuthContext";

import "../../styles/auth.css";

export default function ProtectedRoute() {
    const { user, loading } = useAuth();
    const location = useLocation();

    if (loading) {
        return (
            <div className="auth-loading-screen">
                <BrandLogo
                    size={65}
                    showText={false}
                    to={null}
                />

                <h3>Ventrivex</h3>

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
