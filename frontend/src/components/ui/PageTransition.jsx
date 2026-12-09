import {
    motion,
    useReducedMotion
} from "motion/react";

export default function PageTransition({ children }) {
    const reducedMotion = useReducedMotion();

    return (
        <motion.div
            initial={
                reducedMotion
                    ? false
                    : { opacity: 0, y: 12 }
            }
            animate={{
                opacity: 1,
                y: 0
            }}
            transition={{
                duration: reducedMotion ? 0 : 0.35,
                ease: [0.22, 1, 0.36, 1]
            }}
        >
            {children}
        </motion.div>
    );
}