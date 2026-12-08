
import { motion, useReducedMotion } from "motion/react";

export default function StatCard({
    icon: Icon,
    label,
    value,
    description,
    color = "#a78bfa",
    index = 0
}) {
    const reducedMotion = useReducedMotion();

    return (
        <motion.article
            className="stat-card"
            style={{ "--stat-color": color }}
            initial={
                reducedMotion
                    ? false
                    : { opacity: 0, y: 20 }
            }
            animate={{ opacity: 1, y: 0 }}
            transition={{
                duration: 0.4,
                delay: reducedMotion ? 0 : index * 0.08
            }}
        >
            <div className="stat-card-top">
                <span>{label}</span>

                <div className="stat-icon">
                    <Icon size={20} />
                </div>
            </div>

            <strong className="stat-value">
                {value}
            </strong>

            <p>{description}</p>
        </motion.article>
    );
}
