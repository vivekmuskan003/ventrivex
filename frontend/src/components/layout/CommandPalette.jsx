
import {
    useState,
    useEffect,
    useRef,
    useMemo
} from "react";

import { useNavigate } from "react-router-dom";

import {
    Search,
    LayoutDashboard,
    Folder,
    PlusCircle,
    History,
    FileCheck,
    Home,
    CornerDownLeft
} from "lucide-react";

import {
    motion,
    AnimatePresence
} from "motion/react";

import { useProjects } from "../../context/ProjectContext";

const baseCommands = [
    {
        title: "Dashboard",
        description: "Workspace overview",
        path: "/dashboard",
        icon: LayoutDashboard
    },
    {
        title: "New project",
        description: "Launch Idea Studio",
        path: "/studio",
        icon: PlusCircle
    },
    {
        title: "My projects",
        description: "Manage startup ideas",
        path: "/projects",
        icon: Folder
    },
    {
        title: "Research history",
        description: "Previous research runs",
        path: "/history",
        icon: History
    },
    {
        title: "Validation reports",
        description: "Finalized reports",
        path: "/reports",
        icon: FileCheck
    },
    {
        title: "Home",
        description: "FounderLens website",
        path: "/",
        icon: Home
    }
];

export default function CommandPalette() {
    const navigate = useNavigate();

    const { projects = [] } = useProjects();

    const dialogRef = useRef(null);
    const inputRef = useRef(null);

    const [open, setOpen] = useState(false);
    const [query, setQuery] = useState("");
    const [active, setActive] = useState(0);

    const commands = useMemo(() => [
        ...baseCommands,

        ...projects.map(project => ({
            title: project.name,
            description: "Open startup project",
            path: `/research/${project.id || project._id}`,
            icon: Folder
        }))
    ], [projects]);

    const filtered = commands.filter(command =>
        `${command.title} ${command.description}`
            .toLowerCase()
            .includes(query.toLowerCase())
    );

    useEffect(() => {
        function handleShortcut(event) {
            if (
                (event.ctrlKey || event.metaKey) &&
                event.key.toLowerCase() === "k"
            ) {
                event.preventDefault();

                setOpen(previous => !previous);
            }
        }

        window.addEventListener(
            "keydown",
            handleShortcut
        );

        return () => window.removeEventListener(
            "keydown",
            handleShortcut
        );
    }, []);

    useEffect(() => {
        const dialog = dialogRef.current;

        if (!dialog) return;

        if (open && !dialog.open) {
            setQuery("");
            setActive(0);

            dialog.showModal();
            inputRef.current?.focus();
        }

        if (!open && dialog.open) {
            dialog.close();
        }
    }, [open]);

    useEffect(() => {
        document
            .getElementById(`fl-command-${active}`)
            ?.scrollIntoView({ block: "nearest" });
    }, [active]);

    function execute(command) {
        if (!command) return;

        setOpen(false);
        navigate(command.path);
    }

    function handleKeys(event) {
        if (event.key === "ArrowDown") {
            event.preventDefault();

            setActive(previous =>
                Math.min(
                    previous + 1,
                    Math.max(0, filtered.length - 1)
                )
            );
        }

        if (event.key === "ArrowUp") {
            event.preventDefault();

            setActive(previous =>
                Math.max(previous - 1, 0)
            );
        }

        if (event.key === "Enter") {
            event.preventDefault();
            execute(filtered[active]);
        }
    }

    return (
        <>
            <button
                className="fl-command-trigger"
                onClick={() => setOpen(true)}
            >
                <Search size={17} />

                <span>Search workspace</span>

                <kbd>Ctrl K</kbd>
            </button>

            <dialog
                ref={dialogRef}
                className="fl-command-dialog"
                aria-label="Workspace command palette"
                onCancel={() => setOpen(false)}
                onClose={() => setOpen(false)}
                onClick={event => {
                    if (event.target === dialogRef.current) {
                        setOpen(false);
                    }
                }}
            >
                <AnimatePresence>
                    {open && (
                        <motion.div
                            className="fl-command-panel"
                            initial={{
                                opacity: 0,
                                y: -15,
                                scale: 0.97
                            }}
                            animate={{
                                opacity: 1,
                                y: 0,
                                scale: 1
                            }}
                            onKeyDown={handleKeys}
                        >
                            <div className="fl-command-input">
                                <Search size={22} />

                                <input
                                    ref={inputRef}
                                    value={query}
                                    placeholder="Where do you want to go?"
                                    aria-label="Search commands"
                                    onChange={event => {
                                        setQuery(event.target.value);
                                        setActive(0);
                                    }}
                                />

                                <button
                                    onClick={() => setOpen(false)}
                                >
                                    ESC
                                </button>
                            </div>

                            <div className="fl-command-results">
                                <small>QUICK ACTIONS</small>

                                {filtered.map((command, index) => {
                                    const Icon = command.icon;

                                    return (
                                        <button
                                            id={`fl-command-${index}`}
                                            key={command.path}
                                            className={
                                                `fl-command-item ${
                                                    active === index
                                                        ? "active"
                                                        : ""
                                                }`
                                            }
                                            onMouseEnter={() =>
                                                setActive(index)
                                            }
                                            onClick={() =>
                                                execute(command)
                                            }
                                        >
                                            <Icon size={21} />

                                            <div>
                                                <strong>
                                                    {command.title}
                                                </strong>

                                                <span>
                                                    {command.description}
                                                </span>
                                            </div>

                                            <CornerDownLeft size={16} />
                                        </button>
                                    );
                                })}

                                {!filtered.length && (
                                    <p>No matching commands.</p>
                                )}
                            </div>

                            <footer className="fl-command-footer">
                                <span>↑ ↓ Navigate</span>
                                <span>↵ Select</span>
                                <span>ESC Close</span>
                            </footer>
                        </motion.div>
                    )}
                </AnimatePresence>
            </dialog>
        </>
    );
}
