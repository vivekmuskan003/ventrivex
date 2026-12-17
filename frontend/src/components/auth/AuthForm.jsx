
import { useState } from "react";

import {
    Link,
    Navigate,
    useNavigate,
    useLocation
} from "react-router-dom";

import { motion } from "motion/react";

import {
    ArrowRight,
    ArrowLeft,
    Mail,
    LockKeyhole,
    UserRound,
    Eye,
    EyeOff,
    ShieldCheck,
    BrainCircuit,
    LoaderCircle,
    AlertCircle
} from "lucide-react";

import BrandLogo from "../ui/BrandLogo";

import { useAuth } from "../../context/AuthContext";

import { getErrorMessage } from "../../services/api";

import "../../styles/auth.css";

export default function AuthForm({ mode }) {
    const isRegister = mode === "register";

    const navigate = useNavigate();
    const location = useLocation();

    const {
        login,
        register,
        user,
        loading
    } = useAuth();

    const [form, setForm] = useState({
        name: "",
        email: "",
        password: "",
        confirmPassword: ""
    });

    const [showPassword, setShowPassword] = useState(false);
    const [submitting, setSubmitting] = useState(false);
    const [error, setError] = useState("");

    const from = location.state?.from;

    const destination =
        typeof from === "string" &&
        /^\/(dashboard|studio|projects|research\/[^/]+)$/.test(from)
            ? from
            : "/dashboard";

    const updateField = (event) => {
        setForm((previous) => ({
            ...previous,
            [event.target.name]: event.target.value
        }));

        setError("");
    };

    const handleSubmit = async (event) => {
        event.preventDefault();

        if (submitting) return;

        setError("");

        if (
            isRegister &&
            form.password !== form.confirmPassword
        ) {
            setError("Passwords do not match.");
            return;
        }

        setSubmitting(true);

        try {
            if (isRegister) {
                await register({
                    name: form.name.trim(),
                    email: form.email.trim(),
                    password: form.password
                });
            } else {
                await login({
                    email: form.email.trim(),
                    password: form.password
                });
            }

            navigate(destination, { replace: true });

        } catch (error) {
            setError(getErrorMessage(error));

        } finally {
            setSubmitting(false);
        }
    };

    if (!loading && user) {
        return <Navigate to={destination} replace />;
    }

    return (
        <div className={`auth-page ${isRegister ? "auth-register" : "auth-login"}`}>
            <section className="auth-visual">
                <div className="auth-grid" />
                <div className="auth-glow" />

                <BrandLogo
                    size={48}
                    to="/"
                    className="auth-brand"
                />

                <div className="auth-art" aria-hidden="true">
                    <div className="auth-orbit ring-one" />
                    <div className="auth-orbit ring-two" />
                    <div className="auth-orbit ring-three" />

                    <div className="auth-core">
                        <BrainCircuit
                            size={75}
                            strokeWidth={0.8}
                        />
                    </div>

                    <span className="auth-particle particle-one" />
                    <span className="auth-particle particle-two" />
                    <span className="auth-particle particle-three" />
                </div>

                <div className="auth-visual-content">
                    <span className="auth-eyebrow">
                        INTELLIGENCE FOR FOUNDERS
                    </span>

                    <h1>
                        Build with conviction.
                        <br />
                        <span>Decide with evidence.</span>
                    </h1>

                    <p>
                        Explore opportunities, challenge
                        assumptions and build a stronger
                        foundation for your startup.
                    </p>
                </div>

                <div className="auth-visual-footer">
                    <ShieldCheck size={18} />
                    Evidence-driven. Human-controlled.
                </div>
            </section>

            <section className="auth-form-section">
                <Link to="/" className="auth-back">
                    <ArrowLeft size={16} />
                    Back to website
                </Link>

                <motion.div
                    className="auth-form-container"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ duration: 0.4 }}
                >
                    <div className="auth-mobile-brand">
                        <BrandLogo
                            size={25}
                            to="/"
                        />
                    </div>

                    <span className="auth-eyebrow">
                        {isRegister
                            ? "START YOUR JOURNEY"
                            : "WELCOME BACK"}
                    </span>

                    <h2>
                        {isRegister
                            ? "Create your workspace"
                            : "Sign in to Ventrivex"}
                    </h2>

                    <p className="auth-subtitle">
                        {isRegister
                            ? "Start validating ideas with better evidence."
                            : "Continue your startup research journey."}
                    </p>

                    <form
                        className="auth-form"
                        onSubmit={handleSubmit}
                    >
                        {isRegister && (
                            <div className="auth-field">
                                <label htmlFor="name">
                                    Full name
                                </label>

                                <div className="auth-input">
                                    <UserRound size={18} />

                                    <input
                                        id="name"
                                        name="name"
                                        value={form.name}
                                        onChange={updateField}
                                        placeholder="Your full name"
                                        autoComplete="name"
                                        minLength={2}
                                        maxLength={100}
                                        required
                                    />
                                </div>
                            </div>
                        )}

                        <div className="auth-field">
                            <label htmlFor="email">
                                Email address
                            </label>

                            <div className="auth-input">
                                <Mail size={18} />

                                <input
                                    id="email"
                                    name="email"
                                    type="email"
                                    value={form.email}
                                    onChange={updateField}
                                    placeholder="you@example.com"
                                    autoComplete="email"
                                    maxLength={254}
                                    required
                                />
                            </div>
                        </div>

                        <div className="auth-field">
                            <label htmlFor="password">
                                Password
                            </label>

                            <div className="auth-input">
                                <LockKeyhole size={18} />

                                <input
                                    id="password"
                                    name="password"
                                    type={
                                        showPassword
                                            ? "text"
                                            : "password"
                                    }
                                    value={form.password}
                                    onChange={updateField}
                                    placeholder="Enter your password"
                                    autoComplete={
                                        isRegister
                                            ? "new-password"
                                            : "current-password"
                                    }
                                    minLength={isRegister ? 8 : 1}
                                    maxLength={72}
                                    required
                                />

                                <button
                                    type="button"
                                    className="password-toggle"
                                    onClick={() =>
                                        setShowPassword(!showPassword)
                                    }
                                    aria-label={
                                        showPassword
                                            ? "Hide password"
                                            : "Show password"
                                    }
                                >
                                    {showPassword
                                        ? <EyeOff size={18} />
                                        : <Eye size={18} />}
                                </button>
                            </div>

                            {isRegister && (
                                <small className="auth-hint">
                                    Use at least 8 characters.
                                </small>
                            )}
                        </div>

                        {isRegister && (
                            <div className="auth-field">
                                <label htmlFor="confirmPassword">
                                    Confirm password
                                </label>

                                <div className="auth-input">
                                    <LockKeyhole size={18} />

                                    <input
                                        id="confirmPassword"
                                        name="confirmPassword"
                                        type="password"
                                        value={form.confirmPassword}
                                        onChange={updateField}
                                        placeholder="Confirm your password"
                                        autoComplete="new-password"
                                        maxLength={72}
                                        required
                                    />
                                </div>
                            </div>
                        )}

                        {error && (
                            <div
                                className="auth-error"
                                role="alert"
                            >
                                <AlertCircle size={18} />
                                <span>{error}</span>
                            </div>
                        )}

                        <button
                            type="submit"
                            className="auth-submit"
                            disabled={submitting || loading}
                        >
                            {submitting ? (
                                <>
                                    <LoaderCircle
                                        className="auth-spinner"
                                        size={19}
                                    />
                                    Please wait...
                                </>
                            ) : (
                                <>
                                    {isRegister
                                        ? "Create account"
                                        : "Sign in"}

                                    <ArrowRight size={19} />
                                </>
                            )}
                        </button>
                    </form>

                    <p className="auth-switch">
                        {isRegister
                            ? "Already have an account?"
                            : "New to Ventrivex?"}

                        <Link
                            to={isRegister ? "/login" : "/register"}
                            state={location.state}
                        >
                            {isRegister
                                ? "Sign in"
                                : "Create an account"}
                        </Link>
                    </p>

                    <div className="auth-security-note">
                        <ShieldCheck size={15} />
                        Protected authentication
                    </div>
                </motion.div>
            </section>
        </div>
    );
}
