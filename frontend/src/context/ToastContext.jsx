
import {
    createContext,
    useContext,
    useState,
    useRef,
    useEffect,
    useCallback
} from "react";

import {
    CheckCircle2,
    AlertCircle,
    Info,
    X
} from "lucide-react";

import {
    motion,
    AnimatePresence
} from "motion/react";

const ToastContext = createContext(null);

export function ToastProvider({ children }) {
    const [toasts, setToasts] = useState([]);

    const timers = useRef(new Map());

    const dismiss = useCallback(id => {
        clearTimeout(timers.current.get(id));

        timers.current.delete(id);

        setToasts(previous =>
            previous.filter(toast => toast.id !== id)
        );
    }, []);

    const notify = useCallback((
        message,
        type = "success",
        duration = 4500
    ) => {
        const id = crypto.randomUUID();

        setToasts(previous => [
            ...previous,
            { id, message, type }
        ]);

        timers.current.set(
            id,
            setTimeout(() => dismiss(id), duration)
        );

        return id;
    }, [dismiss]);

    useEffect(() => {
        const currentTimers = timers.current;

        return () => {
            currentTimers.forEach(clearTimeout);
            currentTimers.clear();
        };
    }, []);

    const icons = {
        success: CheckCircle2,
        error: AlertCircle,
        info: Info
    };

    return (
        <ToastContext.Provider value={{ notify }}>
            {children}

            <div className="fl-toast-container">
                <AnimatePresence>
                    {toasts.map(toast => {
                        const Icon =
                            icons[toast.type] || Info;

                        return (
                            <motion.div
                                key={toast.id}
                                className={
                                    `fl-toast ${toast.type}`
                                }
                                role={
                                    toast.type === "error"
                                        ? "alert"
                                        : "status"
                                }
                                initial={{
                                    opacity: 0,
                                    x: 40,
                                    scale: 0.95
                                }}
                                animate={{
                                    opacity: 1,
                                    x: 0,
                                    scale: 1
                                }}
                                exit={{
                                    opacity: 0,
                                    x: 40
                                }}
                            >
                                <Icon size={23} />

                                <p>{toast.message}</p>

                                <button
                                    aria-label="Dismiss notification"
                                    onClick={() =>
                                        dismiss(toast.id)
                                    }
                                >
                                    <X size={17} />
                                </button>
                            </motion.div>
                        );
                    })}
                </AnimatePresence>
            </div>
        </ToastContext.Provider>
    );
}

export function useToast() {
    const context = useContext(ToastContext);

    if (!context) {
        throw new Error(
            "useToast requires ToastProvider"
        );
    }

    return context;
}
