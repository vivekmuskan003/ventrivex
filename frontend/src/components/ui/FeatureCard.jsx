
import { motion, useReducedMotion } from "motion/react";
import { ArrowUpRight } from "lucide-react";

export default function FeatureCard({
    icon: Icon,
    title,
    description,
    className = "",
    children
}) {
    const reducedMotion = useReducedMotion();

    const handleMouseMove = (event) => {
        if (reducedMotion || event.pointerType !== "mouse") return;

        const card = event.currentTarget;
        const rect = card.getBoundingClientRect();

        const x = event.clientX - rect.left;
        const y = event.clientY - rect.top;

        const rotateX = ((y / rect.height) - 0.5) * -8;
        const rotateY = ((x / rect.width) - 0.5) * 8;

        card.style.setProperty("--card-x", `${x}px`);
        card.style.setProperty("--card-y", `${y}px`);

        card.style.transform = `
            perspective(1000px)
            rotateX(${rotateX}deg)
            rotateY(${rotateY}deg)
            translateY(-4px)
        `;
    };

    const handleMouseLeave = (event) => {
        event.currentTarget.style.transform =
            "perspective(1000px) rotateX(0deg) rotateY(0deg)";
    };

    return (
        <motion.div
            initial={reducedMotion ? false : { opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.15 }}
            transition={{ duration: 0.6 }}
            className={`feature-wrapper ${className}`}
        >
            <article
                className="feature-card"
                onPointerMove={handleMouseMove}
                onPointerLeave={handleMouseLeave}
            >
                <div className="feature-card-glow" />

                <div className="feature-top">
                    <div className="feature-icon">
                        <Icon size={25} strokeWidth={1.7} />
                    </div>

                    <ArrowUpRight
                        size={19}
                        className="feature-arrow"
                    />
                </div>

                <h3>{title}</h3>
                <p>{description}</p>

                {children && (
                    <div className="feature-visual">
                        {children}
                    </div>
                )}
            </article>
        </motion.div>
    );
}
