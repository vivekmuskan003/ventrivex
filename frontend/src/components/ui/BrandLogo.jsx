
import { useId } from "react";
import { Link } from "react-router-dom";
import "../../styles/brand.css";

export default function BrandLogo({
    size = 38,
    showText = true,
    animated = true,
    to = "/",
    className = ""
}) {
    const gradientId = useId();

    const content = (
        <>
            <span
                className={`vx-logo-icon ${
                    animated ? "vx-logo-animated" : ""
                }`}
                style={{
                    width: size,
                    height: size
                }}
            >
                <svg
                    xmlns="http://www.w3.org/2000/svg"
                    viewBox="0 0 100 100"
                    fill="none"
                    aria-hidden="true"
                >
                    <defs>
                        <linearGradient
                            id={gradientId}
                            x1="8"
                            y1="8"
                            x2="92"
                            y2="92"
                            gradientUnits="userSpaceOnUse"
                        >
                            <stop
                                offset="0%"
                                stopColor="#C4B5FD"
                            />
                            <stop
                                offset="50%"
                                stopColor="#8B5CF6"
                            />
                            <stop
                                offset="100%"
                                stopColor="#38BDF8"
                            />
                        </linearGradient>
                    </defs>

                    <path
                        d="M8 18 H30 L50 56 L70 18 H92 L50 92 Z"
                        fill={`url(#${gradientId})`}
                    />

                    <path
                        d="M39 8 H61 L50 29 Z"
                        fill="#C4B5FD"
                    />

                    <path
                        d="M50 56 L70 18 H92 L50 92 Z"
                        fill="#38BDF8"
                        fillOpacity="0.12"
                    />
                </svg>
            </span>

            {showText && (
                <span className="vx-brand-name">
                    Ventri<span>vex</span>
                </span>
            )}
        </>
    );

    if (!to) {
        return (
            <span
                className={`vx-brand ${className}`}
                aria-label="Ventrivex"
            >
                {content}
            </span>
        );
    }

    return (
        <Link
            to={to}
            className={`vx-brand ${className}`}
            aria-label="Ventrivex home"
        >
            {content}
        </Link>
    );
}
