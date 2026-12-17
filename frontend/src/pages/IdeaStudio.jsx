
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion, AnimatePresence, useReducedMotion } from "motion/react";

import {
    Lightbulb,
    Globe2,
    BrainCircuit,
    Settings2,
    ArrowLeft,
    ArrowRight,
    Plus,
    X,
    Check,
    Search,
    ShieldCheck,
    Users,
    Sparkles,
    Target,
    Fingerprint
} from "lucide-react";

import { useProjects } from "../context/ProjectContext";
import { useToast } from "../context/ToastContext";

import "../styles/studio.css";

const steps = [
    {
        title: "Your idea",
        subtitle: "Define the concept",
        icon: Lightbulb
    },
    {
        title: "Target market",
        subtitle: "Understand your audience",
        icon: Globe2
    },
    {
        title: "Assumptions",
        subtitle: "Challenge your beliefs",
        icon: BrainCircuit
    },
    {
        title: "Research setup",
        subtitle: "Configure your agents",
        icon: Settings2
    }
];

const industries = [
    "Artificial Intelligence",
    "Education",
    "Healthcare",
    "FinTech",
    "E-commerce",
    "Enterprise SaaS",
    "Cybersecurity",
    "Travel and Hospitality",
    "Agriculture",
    "Clean Technology",
    "Consumer Technology",
    "Other"
];

const agents = [
    {
        id: "market",
        name: "Market Intelligence",
        description: "Explore market conditions and trends.",
        icon: Globe2
    },
    {
        id: "competitor",
        name: "Competitor Discovery",
        description: "Identify competitors and alternatives.",
        icon: Search
    },
    {
        id: "customer",
        name: "Customer Research",
        description: "Investigate customer needs and pain points.",
        icon: Users
    },
    {
        id: "critic",
        name: "Devil's Advocate",
        description: "Challenge assumptions and contradictions.",
        icon: BrainCircuit,
        required: true
    },
    {
        id: "evidence",
        name: "Evidence Verification",
        description: "Check source attribution and supporting evidence.",
        icon: ShieldCheck,
        required: true
    }
];

const initialForm = {
    name: "",
    description: "",
    problem: "",
    solution: "",
    industry: "",
    audience: "",
    geography: "",
    businessModel: "Undecided",
    assumptions: [],
    researchDepth: "standard",
    agents: [
        "market",
        "competitor",
        "customer",
        "critic",
        "evidence"
    ],
    researchQuestion: ""
};

const sampleVenture = {
    name: "SkillBridge AI",
    description:
        "An AI-assisted platform for structured, personalized placement preparation for engineering students.",
    problem:
        "Engineering students often lack a structured, personalized way to identify skill gaps and prepare for placements.",
    solution:
        "Provide skill assessments, tailored learning roadmaps, and interview practice in one guided platform.",
    industry: "Education",
    audience: "Final-year engineering students in India",
    geography: "India",
    businessModel: "Freemium subscription",
    assumptions: [
        "Students need personalized placement preparation.",
        "Students are willing to pay for useful preparation tools.",
        "Existing alternatives do not fully address personalization.",
        "Colleges may purchase institutional subscriptions."
    ],
    researchDepth: "standard",
    agents: [...initialForm.agents],
    researchQuestion:
        "What evidence supports or challenges demand for personalized engineering placement preparation in India?"
};

export default function IdeaStudio() {
    const navigate = useNavigate();
    const { createProject } = useProjects();
    const { notify } = useToast();
    const reducedMotion = useReducedMotion();

    const [step, setStep] = useState(0);
    const [form, setForm] = useState(initialForm);
    const [assumption, setAssumption] = useState("");
    const [errors, setErrors] = useState({});
    const [creating, setCreating] = useState(false);
    const [sampleLoaded, setSampleLoaded] = useState(false);

    const loadSampleVenture = () => {
        setForm({
            ...initialForm,
            ...sampleVenture,
            assumptions: [...sampleVenture.assumptions],
            agents: [...sampleVenture.agents]
        });
        setStep(0);
        setAssumption("");
        setErrors({});
        setSampleLoaded(true);
    };

    const updateField = (field, value) => {
        setForm((previous) => ({
            ...previous,
            [field]: value
        }));

        setErrors((previous) => ({
            ...previous,
            [field]: ""
        }));
    };

    const addAssumption = () => {
        const value = assumption.trim();

        if (!value) return;

        if (form.assumptions.length >= 10) {
            setErrors({
                assumptions: "You can add up to 10 assumptions."
            });
            return;
        }

        if (
            form.assumptions.some(
                (item) =>
                    item.toLowerCase() === value.toLowerCase()
            )
        ) {
            setErrors({
                assumptions: "This assumption already exists."
            });
            return;
        }

        updateField("assumptions", [
            ...form.assumptions,
            value
        ]);

        setAssumption("");
    };

    const removeAssumption = (index) => {
        updateField(
            "assumptions",
            form.assumptions.filter((_, i) => i !== index)
        );
    };

    const toggleAgent = (agent) => {
        if (agent.required) return;

        updateField(
            "agents",
            form.agents.includes(agent.id)
                ? form.agents.filter((id) => id !== agent.id)
                : [...form.agents, agent.id]
        );
    };

    const validateStep = () => {
        const nextErrors = {};

        if (step === 0) {
            if (form.name.trim().length < 2) {
                nextErrors.name = "Enter a project name.";
            }

            if (form.description.trim().length < 20) {
                nextErrors.description =
                    "Describe your idea in at least 20 characters.";
            }

            if (!form.problem.trim()) {
                nextErrors.problem = "Describe the problem.";
            }

            if (!form.solution.trim()) {
                nextErrors.solution = "Describe your solution.";
            }
        }

        if (step === 1) {
            if (!form.industry) {
                nextErrors.industry = "Select an industry.";
            }

            if (!form.audience.trim()) {
                nextErrors.audience =
                    "Describe your target customers.";
            }

            if (!form.geography.trim()) {
                nextErrors.geography =
                    "Specify your target geography.";
            }
        }

        if (step === 2 && form.assumptions.length === 0) {
            nextErrors.assumptions =
                "Add at least one assumption to investigate.";
        }

        if (step === 3) {
            const researchAgents = [
                "market",
                "competitor",
                "customer"
            ];

            if (
                !researchAgents.some(
                    (id) => form.agents.includes(id)
                )
            ) {
                nextErrors.agents =
                    "Select at least one research agent.";
            }
        }

        setErrors(nextErrors);

        return Object.keys(nextErrors).length === 0;
    };

    const nextStep = () => {
        if (validateStep()) {
            setStep((previous) => previous + 1);
        }
    };

    const previousStep = () => {
        setErrors({});
        setStep((previous) => previous - 1);
    };

    const handleSubmit = async (event) => {
        event.preventDefault();

        if (step < 3) {
            nextStep();
            return;
        }

        if (!validateStep() || creating) return;

        setCreating(true);

        try {
            const project = await createProject({
                ...form,
                name: form.name.trim(),
                description: form.description.trim()
            });

            notify("Startup project created.", "success");

            navigate(`/research/${project.id}`);
        } catch (error) {
            const message =
                error.response?.data?.message ||
                "Something went wrong.";

            setErrors({
                submit:
                    error.response?.data?.message ||
                    "Unable to create the project."
            });

            notify(message, "error");

            setCreating(false);
        }
    };

    const field = (
        name,
        label,
        placeholder,
        multiline = false,
        maxLength = 200
    ) => (
        <div className="studio-field">
            <label htmlFor={name}>
                {label}
                <span className="required-mark">*</span>
            </label>

            {multiline ? (
                <textarea
                    id={name}
                    rows={4}
                    value={form[name]}
                    maxLength={maxLength}
                    placeholder={placeholder}
                    onChange={(event) =>
                        updateField(name, event.target.value)
                    }
                    aria-invalid={Boolean(errors[name])}
                />
            ) : (
                <input
                    id={name}
                    type="text"
                    value={form[name]}
                    maxLength={maxLength}
                    placeholder={placeholder}
                    onChange={(event) =>
                        updateField(name, event.target.value)
                    }
                    aria-invalid={Boolean(errors[name])}
                />
            )}

            {errors[name] && (
                <small className="field-error" role="alert">
                    {errors[name]}
                </small>
            )}
        </div>
    );

    const StepIcon = steps[step].icon;

    return (
        <div className="studio-page">
            <div className="studio-heading">
                <span className="workspace-eyebrow">
                    FROM HYPOTHESIS TO EVIDENCE
                </span>

                <h1>Idea Studio</h1>

                <p>
                    Give your idea a foundation of evidence.
                    Let's define what your research needs to answer.
                </p>

                <button
                    className="studio-sample-button"
                    onClick={loadSampleVenture}
                    type="button"
                >
                    <Sparkles size={16} />
                    Load fictional SkillBridge AI sample
                </button>

                {sampleLoaded && (
                    <small className="studio-sample-note">
                        Fictional example only. No research findings are
                        prefilled; research starts only when you choose to run it.
                    </small>
                )}
            </div>

            <div className="studio-progress">
                {steps.map((item, index) => (
                    <div
                        key={item.title}
                        className={`studio-step ${
                            index === step ? "current" : ""
                        } ${index < step ? "completed" : ""}`}
                        aria-current={
                            index === step ? "step" : undefined
                        }
                    >
                        <div className="step-number">
                            {index < step
                                ? <Check size={18} />
                                : index + 1
                            }
                        </div>

                        <div className="step-text">
                            <strong>{item.title}</strong>
                            <small>{item.subtitle}</small>
                        </div>
                    </div>
                ))}

                <div
                    className="studio-progress-line"
                    style={{
                        "--progress": `${step / 3 * 100}%`
                    }}
                />
            </div>

            <div className="studio-layout">
                <form
                    className="studio-form"
                    onSubmit={handleSubmit}
                >
                    <div className="studio-form-header">
                        <div className="studio-form-icon">
                            <StepIcon size={26} />
                        </div>

                        <div>
                            <span>STEP {step + 1} OF 4</span>
                            <h2>{steps[step].title}</h2>
                        </div>
                    </div>

                    <AnimatePresence mode="wait">
                        <motion.div
                            key={step}
                            className="studio-form-body"
                            initial={{
                                opacity: 0,
                                x: reducedMotion ? 0 : 15
                            }}
                            animate={{ opacity: 1, x: 0 }}
                            exit={{
                                opacity: 0,
                                x: reducedMotion ? 0 : -15
                            }}
                            transition={{
                                duration: reducedMotion ? 0 : 0.2
                            }}
                        >
                            {step === 0 && (
                                <>
                                    {field(
                                        "name",
                                        "Startup or project name",
                                        "e.g. EcoRoute",
                                        false,
                                        100
                                    )}

                                    {field(
                                        "description",
                                        "Describe your startup idea",
                                        "What are you building and why?",
                                        true,
                                        2000
                                    )}

                                    {field(
                                        "problem",
                                        "What problem are you solving?",
                                        "Describe the customer's pain point...",
                                        true,
                                        1500
                                    )}

                                    {field(
                                        "solution",
                                        "Your proposed solution",
                                        "How will your product solve this problem?",
                                        true,
                                        1500
                                    )}
                                </>
                            )}

                            {step === 1 && (
                                <>
                                    <div className="studio-field">
                                        <label htmlFor="industry">
                                            Industry
                                            <span className="required-mark">*</span>
                                        </label>

                                        <select
                                            id="industry"
                                            value={form.industry}
                                            onChange={(event) =>
                                                updateField(
                                                    "industry",
                                                    event.target.value
                                                )
                                            }
                                        >
                                            <option value="">
                                                Select an industry
                                            </option>

                                            {industries.map((industry) => (
                                                <option
                                                    key={industry}
                                                    value={industry}
                                                >
                                                    {industry}
                                                </option>
                                            ))}
                                        </select>

                                        {errors.industry && (
                                            <small className="field-error">
                                                {errors.industry}
                                            </small>
                                        )}
                                    </div>

                                    {field(
                                        "audience",
                                        "Target customers",
                                        "e.g. College students preparing for placements",
                                        true,
                                        1000
                                    )}

                                    {field(
                                        "geography",
                                        "Target geography",
                                        "e.g. India, Europe, Global",
                                        false,
                                        200
                                    )}

                                    <div className="studio-field">
                                        <label htmlFor="businessModel">
                                            Business model
                                        </label>

                                        <select
                                            id="businessModel"
                                            value={form.businessModel}
                                            onChange={(event) =>
                                                updateField(
                                                    "businessModel",
                                                    event.target.value
                                                )
                                            }
                                        >
                                            {[
                                                "Undecided",
                                                "B2B",
                                                "B2C",
                                                "B2B2C",
                                                "Marketplace",
                                                "Subscription",
                                                "Freemium",
                                                "Other"
                                            ].map((model) => (
                                                <option key={model}>
                                                    {model}
                                                </option>
                                            ))}
                                        </select>
                                    </div>
                                </>
                            )}

                            {step === 2 && (
                                <>
                                    <div className="studio-notice">
                                        <BrainCircuit size={23} />

                                        <div>
                                            <strong>
                                                Every startup has assumptions.
                                            </strong>

                                            <p>
                                                Identify beliefs that must be
                                                true for your startup to succeed.
                                                These will become research
                                                questions for the AI agents.
                                            </p>
                                        </div>
                                    </div>

                                    <div className="studio-field">
                                        <label htmlFor="assumption">
                                            Add an assumption
                                        </label>

                                        <div className="assumption-input">
                                            <input
                                                id="assumption"
                                                value={assumption}
                                                maxLength={500}
                                                placeholder="Customers will pay for..."
                                                onChange={(event) =>
                                                    setAssumption(
                                                        event.target.value
                                                    )
                                                }
                                                onKeyDown={(event) => {
                                                    if (event.key === "Enter") {
                                                        event.preventDefault();
                                                        addAssumption();
                                                    }
                                                }}
                                            />

                                            <button
                                                type="button"
                                                onClick={addAssumption}
                                                aria-label="Add assumption"
                                            >
                                                <Plus size={21} />
                                            </button>
                                        </div>

                                        {errors.assumptions && (
                                            <small className="field-error">
                                                {errors.assumptions}
                                            </small>
                                        )}
                                    </div>

                                    <div className="assumption-list">
                                        {form.assumptions.map((item, index) => (
                                            <div
                                                className="assumption-item"
                                                key={`${index}-${item}`}
                                            >
                                                <span>{index + 1}</span>

                                                <p>{item}</p>

                                                <button
                                                    type="button"
                                                    onClick={() =>
                                                        removeAssumption(index)
                                                    }
                                                    aria-label={`Remove assumption ${index + 1}`}
                                                >
                                                    <X size={17} />
                                                </button>
                                            </div>
                                        ))}
                                    </div>

                                    <div className="assumption-examples">
                                        <h4>Example assumptions</h4>

                                        {[
                                            "Customers experience this problem frequently.",
                                            "Customers are willing to pay for a solution.",
                                            "Existing alternatives do not solve the problem effectively.",
                                            "We can reach our target customers affordably."
                                        ].map((item) => (
                                            <button
                                                type="button"
                                                key={item}
                                                disabled={
                                                    form.assumptions.includes(item) ||
                                                    form.assumptions.length >= 10
                                                }
                                                onClick={() =>
                                                    updateField(
                                                        "assumptions",
                                                        [...form.assumptions, item]
                                                    )
                                                }
                                            >
                                                <Plus size={14} />
                                                {item}
                                            </button>
                                        ))}
                                    </div>
                                </>
                            )}

                            {step === 3 && (
                                <>
                                    <div className="studio-field">
                                        <label>Research depth</label>

                                        <div className="depth-options">
                                            {[
                                                {
                                                    id: "quick",
                                                    name: "Quick scan",
                                                    description: "Initial exploration"
                                                },
                                                {
                                                    id: "standard",
                                                    name: "Standard",
                                                    description: "Balanced research"
                                                },
                                                {
                                                    id: "deep",
                                                    name: "Deep research",
                                                    description: "Broader investigation"
                                                }
                                            ].map((depth) => (
                                                <button
                                                    type="button"
                                                    key={depth.id}
                                                    aria-pressed={
                                                        form.researchDepth === depth.id
                                                    }
                                                    className={`depth-option ${
                                                        form.researchDepth === depth.id
                                                            ? "selected"
                                                            : ""
                                                    }`}
                                                    onClick={() =>
                                                        updateField(
                                                            "researchDepth",
                                                            depth.id
                                                        )
                                                    }
                                                >
                                                    <strong>{depth.name}</strong>
                                                    <small>{depth.description}</small>
                                                </button>
                                            ))}
                                        </div>
                                    </div>

                                    <div className="studio-field">
                                        <label>Select AI agents</label>

                                        <div className="agent-options">
                                            {agents.map((agent) => (
                                                <button
                                                    type="button"
                                                    key={agent.id}
                                                    aria-pressed={
                                                        form.agents.includes(agent.id)
                                                    }
                                                    className={`agent-option ${
                                                        form.agents.includes(agent.id)
                                                            ? "selected"
                                                            : ""
                                                    }`}
                                                    onClick={() =>
                                                        toggleAgent(agent)
                                                    }
                                                    disabled={agent.required}
                                                >
                                                    <div className="agent-option-icon">
                                                        <agent.icon size={21} />
                                                    </div>

                                                    <div className="agent-option-text">
                                                        <strong>{agent.name}</strong>
                                                        <small>{agent.description}</small>
                                                    </div>

                                                    <span className="agent-check">
                                                        {form.agents.includes(agent.id) && (
                                                            <Check size={15} />
                                                        )}
                                                    </span>

                                                    {agent.required && (
                                                        <span className="required-agent">
                                                            Required
                                                        </span>
                                                    )}
                                                </button>
                                            ))}
                                        </div>

                                        {errors.agents && (
                                            <small className="field-error">
                                                {errors.agents}
                                            </small>
                                        )}
                                    </div>

                                    <div className="studio-field">
                                        <label htmlFor="researchQuestion">
                                            Additional research question
                                            <span className="optional-mark">
                                                Optional
                                            </span>
                                        </label>

                                        <textarea
                                            id="researchQuestion"
                                            rows={3}
                                            maxLength={1000}
                                            value={form.researchQuestion}
                                            placeholder="What else should the agents investigate?"
                                            onChange={(event) =>
                                                updateField(
                                                    "researchQuestion",
                                                    event.target.value
                                                )
                                            }
                                        />
                                    </div>

                                    <div className="studio-notice">
                                        <Fingerprint size={23} />

                                        <div>
                                            <strong>
                                                Human review is mandatory
                                            </strong>

                                            <p>
                                                Research findings must be reviewed
                                                before a final validation report
                                                can be generated.
                                            </p>
                                        </div>
                                    </div>
                                </>
                            )}
                        </motion.div>
                    </AnimatePresence>

                    {errors.submit && (
                        <p className="field-error" role="alert">
                            {errors.submit}
                        </p>
                    )}

                    <div className="studio-form-footer">
                        <button
                            type="button"
                            className="secondary-button"
                            onClick={
                                step === 0
                                    ? () => navigate("/dashboard")
                                    : previousStep
                            }
                        >
                            <ArrowLeft size={17} />
                            {step === 0 ? "Cancel" : "Back"}
                        </button>

                        <button
                            type="submit"
                            className="primary-button"
                            disabled={creating}
                        >
                            {step === 3
                                ? "Create research project"
                                : "Continue"
                            }

                            {step === 3
                                ? <Sparkles size={17} />
                                : <ArrowRight size={17} />
                            }
                        </button>
                    </div>
                </form>

                <aside className="studio-summary">
                    <div className="summary-heading">
                        <Target size={22} />
                        <h3>Project overview</h3>
                    </div>

                    <div className="summary-project">
                        <div className="summary-project-icon">
                            <Lightbulb size={28} />
                        </div>

                        <h3>{form.name || "Untitled startup"}</h3>

                        <p>
                            {form.description ||
                                "Your startup description will appear here."}
                        </p>
                    </div>

                    <div className="summary-details">
                        <div>
                            <span>Industry</span>
                            <strong>{form.industry || "Not selected"}</strong>
                        </div>

                        <div>
                            <span>Geography</span>
                            <strong>{form.geography || "Not specified"}</strong>
                        </div>

                        <div>
                            <span>Business model</span>
                            <strong>{form.businessModel}</strong>
                        </div>

                        <div>
                            <span>Assumptions</span>
                            <strong>{form.assumptions.length}</strong>
                        </div>

                        <div>
                            <span>Selected agents</span>
                            <strong>{form.agents.length}</strong>
                        </div>

                        <div>
                            <span>Research depth</span>
                            <strong className="capitalize">
                                {form.researchDepth}
                            </strong>
                        </div>
                    </div>

                    <div className="summary-principle">
                        <ShieldCheck size={20} />

                        <div>
                            <strong>Evidence before conclusions</strong>

                            <p>
                                Ventrivex investigates assumptions.
                                It does not guarantee startup success.
                            </p>
                        </div>
                    </div>

                    <p className="local-storage-notice">
                        Your projects are stored in your account.
                        Avoid including confidential or sensitive information
                        in AI research requests.
                    </p>
                </aside>
            </div>
        </div>
    );
}
