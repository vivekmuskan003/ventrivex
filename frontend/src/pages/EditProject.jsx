
import { useEffect, useState } from "react";

import {
    useParams,
    useNavigate,
    Link
} from "react-router-dom";

import {
    GitBranch,
    ArrowLeft,
    ArrowRight,
    LoaderCircle,
    ShieldCheck
} from "lucide-react";

import api from "../services/api";

import {
    useProjects
} from "../context/ProjectContext";

import {
    useToast
} from "../context/ToastContext";

import Skeleton from "../components/ui/Skeleton";

export default function EditProject() {
    const { id } = useParams();

    const navigate = useNavigate();

    const { createProject } = useProjects();

    const { notify } = useToast();

    const [form, setForm] = useState(null);
    const [assumptions, setAssumptions] = useState("");
    const [error, setError] = useState("");
    const [saving, setSaving] = useState(false);

    useEffect(() => {
        let active = true;

        setForm(null);
        setError("");

        api.get(`/projects/${id}`)
            .then(({ data }) => {
                if (!active) return;

                const project = data.project || data;

                setForm({
                    name: project.name,
                    description: project.description || "",
                    problem: project.problem || "",
                    solution: project.solution || "",
                    industry: project.industry || "",
                    audience: project.audience || "",
                    geography: project.geography || "",
                    businessModel:
                        project.businessModel || "Undecided",
                    researchDepth:
                        project.researchDepth || "standard",
                    agents: project.agents || [
                        "market",
                        "competitor",
                        "customer",
                        "critic",
                        "evidence"
                    ],
                    researchQuestion:
                        project.researchQuestion || ""
                });

                setAssumptions(
                    (project.assumptions || []).join("\n")
                );
            })
            .catch(error => {
                if (active) {
                    setError(
                        error.response?.data?.message ||
                        "Unable to load project."
                    );
                }
            });

        return () => {
            active = false;
        };
    }, [id]);

    function updateField(event) {
        const { name, value } = event.target;

        setForm(previous => ({
            ...previous,
            [name]: value
        }));
    }

    async function saveRevision(event) {
        event.preventDefault();

        if (saving) return;

        const assumptionList = assumptions
            .split("\n")
            .map(item => item.trim())
            .filter(Boolean);

        if (
            assumptionList.length < 1 ||
            assumptionList.length > 10 ||
            assumptionList.some(item => item.length > 500)
        ) {
            setError(
                "Provide 1–10 assumptions, each under 500 characters."
            );

            return;
        }

        if (
            new Set(
                assumptionList.map(item =>
                    item.toLowerCase()
                )
            ).size !== assumptionList.length
        ) {
            setError("Remove duplicate assumptions.");
            return;
        }

        setSaving(true);
        setError("");

        try {
            const project = await createProject({
                ...form,

                name: form.name.trim(),

                description: form.description.trim(),

                assumptions: assumptionList
            });

            notify(
                "Revised project created successfully.",
                "success"
            );

            navigate(
                `/research/${project.id || project._id}`
            );

        } catch (error) {
            const message =
                error.response?.data?.message ||
                error.message ||
                "Unable to save revision.";

            setError(message);
            notify(message, "error");

        } finally {
            setSaving(false);
        }
    }

    if (!form) {
        return error
            ? <div className="fl-error-message">{error}</div>
            : <Skeleton count={3} height={130} />;
    }

    return (
        <main className="fl-library-page fl-revision-page">
            <Link
                className="fl-back-link"
                to={`/research/${id}`}
            >
                <ArrowLeft size={17} />
                Return to project
            </Link>

            <header className="fl-library-header">
                <span className="fl-eyebrow">
                    <GitBranch size={17} />
                    PROJECT REVISION
                </span>

                <h1>Refine your hypothesis.</h1>

                <p>
                    Update your startup idea based on
                    research and human judgment.
                </p>
            </header>

            <div className="fl-revision-notice">
                <ShieldCheck size={26} />

                <div>
                    <strong>Your original research is preserved.</strong>

                    <p>
                        Saving creates a separate project draft.
                        New research and human review will be required.
                    </p>
                </div>
            </div>

            <form
                className="fl-edit-form"
                onSubmit={saveRevision}
            >
                <fieldset disabled={saving}>
                    <label>
                        Project name

                        <input
                            name="name"
                            value={form.name}
                            onChange={updateField}
                            minLength={2}
                            maxLength={100}
                            required
                        />
                    </label>

                    {[
                        ["description", "Startup description", 2000],
                        ["problem", "Problem statement", 1500],
                        ["solution", "Proposed solution", 1500],
                        ["audience", "Target audience", 1000]
                    ].map(([name, label, max]) => (
                        <label key={name}>
                            {label}

                            <textarea
                                name={name}
                                value={form[name]}
                                onChange={updateField}
                                rows={4}
                                maxLength={max}
                                minLength={
                                    name === "description" ? 20 : 1
                                }
                                required
                            />
                        </label>
                    ))}

                    <label>
                        Industry

                        <input
                            name="industry"
                            value={form.industry}
                            onChange={updateField}
                            required
                        />
                    </label>

                    <label>
                        Target geography

                        <input
                            name="geography"
                            value={form.geography}
                            onChange={updateField}
                            maxLength={200}
                            required
                        />
                    </label>

                    <label>
                        Business model

                        <select
                            name="businessModel"
                            value={form.businessModel}
                            onChange={updateField}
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
                            ].map(model => (
                                <option key={model}>
                                    {model}
                                </option>
                            ))}
                        </select>
                    </label>

                    <label>
                        Revised assumptions

                        <textarea
                            rows={7}
                            value={assumptions}
                            onChange={event =>
                                setAssumptions(event.target.value)
                            }
                            placeholder="Enter one assumption per line"
                            required
                        />

                        <small>
                            Enter one assumption per line.
                        </small>
                    </label>

                    <label>
                        Additional research question

                        <textarea
                            name="researchQuestion"
                            value={form.researchQuestion}
                            onChange={updateField}
                            maxLength={1000}
                            rows={3}
                        />
                    </label>
                </fieldset>

                {error && (
                    <div className="fl-error-message">
                        {error}
                    </div>
                )}

                <button
                    className="fl-primary-button"
                    disabled={saving}
                    type="submit"
                >
                    {saving
                        ? <LoaderCircle
                            className="fl-spinner"
                            size={18}
                          />
                        : <GitBranch size={18} />}

                    {saving
                        ? "Creating revision..."
                        : "Create revised project"}

                    <ArrowRight size={18} />
                </button>
            </form>
        </main>
    );
}
