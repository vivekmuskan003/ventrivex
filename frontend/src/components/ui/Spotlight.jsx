
import { useEffect, useRef } from "react";

export default function Spotlight() {
    const spotlightRef = useRef();

    useEffect(() => {
        const media = window.matchMedia(
            "(pointer: fine) and (prefers-reduced-motion: no-preference)"
        );

        if (!media.matches) return;

        const handleMouseMove = (event) => {
            if (!spotlightRef.current) return;

            spotlightRef.current.style.setProperty(
                "--mouse-x",
                `${event.clientX}px`
            );

            spotlightRef.current.style.setProperty(
                "--mouse-y",
                `${event.clientY}px`
            );
        };

        window.addEventListener("pointermove", handleMouseMove, {
            passive: true
        });

        return () => {
            window.removeEventListener(
                "pointermove",
                handleMouseMove
            );
        };
    }, []);

    return (
        <div
            ref={spotlightRef}
            className="global-spotlight"
            aria-hidden="true"
        />
    );
}
