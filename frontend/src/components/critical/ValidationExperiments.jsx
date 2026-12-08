
import {
    FlaskConical,
    Target,
    ClipboardList,
    ArrowRight
} from "lucide-react";

import { motion } from "motion/react";

export default function ValidationExperiments({
    experiments = []
}) {
    return (
        <div className="ct-experiment-grid">
            {experiments.map((experiment, index) => (
                <motion.article
                    className="ct-experiment"
                    key={experiment.id}

                    initial={{
                        opacity: 0,
                        y: 15
                    }}

                    whileInView={{
                        opacity: 1,
                        y: 0
                    }}

                    viewport={{ once: true }}

                    transition={{
                        delay: Math.min(index * 0.07, 0.3)
                    }}
                >
                    <div className="ct-experiment-top">
                        <div className="ct-experiment-icon">
                            <FlaskConical size={24} />
                        </div>

                        <span className={
                            `ct-priority ${experiment.priority}`
                        }>
                            {experiment.priority} priority
                        </span>
                    </div>

                    <small>
                        EXPERIMENT {String(index + 1).padStart(2, "0")}
                    </small>

                    <h3>{experiment.assumption}</h3>

                    <div className="ct-experiment-detail">
                        <Target size={18} />

                        <div>
                            <strong>Objective</strong>
                            <p>{experiment.objective}</p>
                        </div>
                    </div>

                    <div className="ct-experiment-detail">
                        <ClipboardList size={18} />

                        <div>
                            <strong>Proposed method</strong>
                            <p>{experiment.method}</p>
                        </div>
                    </div>

                    <div className="ct-experiment-footer">
                        <span>Not yet conducted</span>
                        <ArrowRight size={17} />
                    </div>
                </motion.article>
            ))}

            {!experiments.length && (
                <p>No validation experiments generated.</p>
            )}
        </div>
    );
}
