
import { motion, useReducedMotion } from "motion/react";
import { Link } from "react-router-dom";

import {
    ArrowRight,
    ArrowUpRight,
    Sparkles,
    Search,
    Globe2,
    BrainCircuit,
    ShieldCheck,
    Fingerprint,
    CheckCircle2,
    ScanLine,
    Zap,
    Network,
    Target,
    Database,
    UsersRound,
    GitBranch,
    Activity,
    FlaskConical,
    BarChart3
} from "lucide-react";

import Navbar from "../components/layout/Navbar";
import Footer from "../components/layout/Footer";
import Spotlight from "../components/ui/Spotlight";
import FeatureCard from "../components/ui/FeatureCard";
import IntelligenceOrb from "../components/three/IntelligenceOrb";

import "../styles/landing.css";

const technologies = [
    { icon: BrainCircuit, name: "Multi-Agent AI" },
    { icon: Globe2, name: "Market Intelligence" },
    { icon: ShieldCheck, name: "Evidence Verification" },
    { icon: Network, name: "Agent Orchestration" },
    { icon: Fingerprint, name: "Human Judgment" },
    { icon: Database, name: "Open Access AI" }
];

const workflow = [
    {
        number: "01",
        icon: Target,
        title: "Define your idea",
        description:
            "Describe your startup idea, target audience and assumptions."
    },
    {
        number: "02",
        icon: Search,
        title: "Research intelligently",
        description:
            "Specialized agents investigate markets, competitors and customer needs."
    },
    {
        number: "03",
        icon: BrainCircuit,
        title: "Challenge assumptions",
        description:
            "Our critical thinking engine identifies contradictions and missing evidence."
    },
    {
        number: "04",
        icon: Fingerprint,
        title: "You make the decision",
        description:
            "Review the findings, challenge conclusions and choose your next step."
    }
];

const intelligenceModules = [
    {
        icon: UsersRound,
        title: "AI Boardroom",
        description:
            "Compare five evidence-grounded perspectives, surface disagreements and keep the founder in control.",
        preview: "boardroom",
        status: "available"
    },
    {
        icon: GitBranch,
        title: "Evidence DNA",
        description:
            "Trace the links between project assumptions, findings, sources and founder decisions.",
        preview: "evidence",
        status: "available"
    },
    {
        icon: ScanLine,
        title: "Founder Mirror",
        description:
            "A structured view for reflecting on founder assumptions, blind spots and open questions.",
        preview: "mirror",
        status: "planned"
    },
    {
        icon: Activity,
        title: "Venture Evolution",
        description:
            "A traceable timeline for seeing how research and decisions shape a venture over time.",
        preview: "evolution",
        status: "planned"
    },
    {
        icon: FlaskConical,
        title: "Experiment Lab",
        description:
            "Turn uncertain assumptions into measurable experiments and track what you learn.",
        preview: "experiments",
        status: "planned"
    },
    {
        icon: BarChart3,
        title: "Venture Simulator",
        description:
            "Explore how different assumptions could change a venture’s possible outcomes.",
        preview: "simulator",
        status: "planned"
    }
];

function ModulePreview({ type }) {
    if (type === "boardroom") {
        return (
            <div className="suite-art suite-art-boardroom" aria-hidden="true">
                <span className="suite-orbit suite-orbit-one" />
                <span className="suite-orbit suite-orbit-two" />
                <span className="suite-orbit suite-orbit-three" />
                <span className="suite-boardroom-core" />
                <span className="suite-role suite-role-one">Opportunity</span>
                <span className="suite-role suite-role-two">Customer</span>
                <span className="suite-role suite-role-three">Risk</span>
            </div>
        );
    }

    if (type === "evidence") {
        return (
            <div className="suite-art suite-art-evidence" aria-hidden="true">
                <svg viewBox="0 0 300 110">
                    <path d="M37 54 105 27 163 66 242 30M37 54l65 39 61-27 79 25M105 27l-3 66M163 66l79-36" />
                    <circle cx="37" cy="54" r="8" />
                    <circle cx="105" cy="27" r="7" />
                    <circle cx="102" cy="93" r="6" />
                    <circle cx="163" cy="66" r="9" />
                    <circle cx="242" cy="30" r="7" />
                    <circle cx="242" cy="93" r="6" />
                </svg>
                <span className="suite-graph-key">
                    <i /> Claims <i /> Sources <i /> Decisions
                </span>
            </div>
        );
    }

    if (type === "mirror") {
        return (
            <div className="suite-art suite-art-mirror" aria-hidden="true">
                {["Evidence", "Assumptions", "Confidence", "Open questions"].map(
                    (label, index) => (
                        <div className="suite-signal" key={label}>
                            <span>{label}</span>
                            <i className={`suite-signal-mark mark-${index + 1}`} />
                        </div>
                    )
                )}
            </div>
        );
    }

    if (type === "evolution") {
        return (
            <div className="suite-art suite-art-evolution" aria-hidden="true">
                <div className="suite-timeline-line" />
                {[
                    ["Idea", "01"],
                    ["Research", "02"],
                    ["Decision", "03"],
                    ["Next step", "04"]
                ].map(([label, number], index) => (
                    <div className="suite-timeline-step" key={number}>
                        <span className={`timeline-dot dot-${index + 1}`} />
                        <strong>{number}</strong>
                        <small>{label}</small>
                    </div>
                ))}
            </div>
        );
    }

    if (type === "experiments") {
        return (
            <div className="suite-art suite-art-experiments" aria-hidden="true">
                <div><i /> Hypothesis <span>Ready to test</span></div>
                <div><i /> Method <span>Customer interviews</span></div>
                <div><i /> Learning <span>Awaiting evidence</span></div>
            </div>
        );
    }

    return (
        <div className="suite-art suite-art-simulator" aria-hidden="true">
            <div className="suite-scenario">
                <span>Conservative</span>
                <i className="scenario-low" />
            </div>
            <div className="suite-scenario">
                <span>Baseline</span>
                <i className="scenario-mid" />
            </div>
            <div className="suite-scenario">
                <span>Upside</span>
                <i className="scenario-high" />
            </div>
        </div>
    );
}

function SectionHeading({ label, title, highlight, description }) {
    const reducedMotion = useReducedMotion();

    return (
        <motion.div
            className="section-heading"
            initial={reducedMotion ? false : { opacity: 0, y: 25 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.7 }}
        >
            <span className="section-label">
                <span className="label-dot" />
                {label}
            </span>

            <h2>
                {title}{" "}
                <span className="gradient-text">{highlight}</span>
            </h2>

            <p>{description}</p>
        </motion.div>
    );
}

export default function Landing() {
    const reducedMotion = useReducedMotion();

    const heroAnimation = {
        hidden: { opacity: 0, y: reducedMotion ? 0 : 30 },
        visible: {
            opacity: 1,
            y: 0,
            transition: { duration: 0.8 }
        }
    };

    return (
        <div className="landing-page">
            <Spotlight />
            <Navbar />

            <main>
                <section className="hero-section">
                    <div className="hero-grid" />
                    <div className="hero-glow glow-one" />
                    <div className="hero-glow glow-two" />

                    <div className="container hero-container">
                        <motion.div
                            className="hero-content"
                            initial="hidden"
                            animate="visible"
                            transition={{ staggerChildren: 0.15 }}
                        >
                            <motion.div
                                className="hero-badge"
                                variants={heroAnimation}
                            >
                                <Sparkles size={14} />
                                <span>
                                    THE NEXT GENERATION OF VENTURE INTELLIGENCE
                                </span>
                                <ArrowUpRight size={13} />
                            </motion.div>

                            <motion.h1 variants={heroAnimation}>
                                From uncertainty to{" "}
                                <span className="gradient-text">
                                    intelligence.
                                </span>
                            </motion.h1>

                            <motion.p
                                className="hero-description"
                                variants={heroAnimation}
                            >
                                Research smarter. Challenge assumptions.
                                Build ventures backed by evidence,
                                not guesswork.
                            </motion.p>

                            <motion.div
                                className="hero-actions"
                                variants={heroAnimation}
                            >
                                <Link
                                    to="/studio"
                                    className="primary-button"
                                >
                                    Start validating
                                    <ArrowUpRight size={19} />
                                </Link>

                                <a
                                    href="#workflow"
                                    className="secondary-button"
                                >
                                    <ScanLine size={18} />
                                    Explore workflow
                                </a>
                            </motion.div>

                            <motion.div
                                className="hero-trust"
                                variants={heroAnimation}
                            >
                                <span>
                                    <CheckCircle2 size={14} />
                                    Evidence-first
                                </span>

                                <span>
                                    <CheckCircle2 size={14} />
                                    Human-controlled
                                </span>

                                <span>
                                    <CheckCircle2 size={14} />
                                    Open access
                                </span>
                            </motion.div>
                        </motion.div>

                        <motion.div
                            className="hero-visual"
                            initial={{
                                opacity: 0,
                                scale: reducedMotion ? 1 : 0.85
                            }}
                            animate={{ opacity: 1, scale: 1 }}
                            transition={{ duration: 1.3 }}
                        >
                            <div className="orb-halo" />

                            <IntelligenceOrb />

                            <div className="floating-card floating-one">
                                <div className="floating-icon">
                                    <Globe2 size={19} />
                                </div>
                                <div>
                                    <strong>Market Intelligence</strong>
                                    <small>Discover opportunities</small>
                                </div>
                            </div>

                            <div className="floating-card floating-two">
                                <div className="floating-icon cyan">
                                    <ShieldCheck size={19} />
                                </div>
                                <div>
                                    <strong>Evidence Engine</strong>
                                    <small>Trace every claim</small>
                                </div>
                            </div>

                            <div className="floating-card floating-three">
                                <div className="floating-icon amber">
                                    <BrainCircuit size={19} />
                                </div>
                                <div>
                                    <strong>Critical Thinking</strong>
                                    <small>Challenge assumptions</small>
                                </div>
                            </div>

                            <div className="orb-caption">
                                <span className="status-dot" />
                                VENTRIVEX INTELLIGENCE ENGINE
                            </div>
                        </motion.div>
                    </div>
                </section>

                <section className="technology-section">
                    <p>DESIGNED AROUND INTELLIGENT RESEARCH</p>

                    <div className="marquee">
                        <div className="marquee-track">
                            {[0, 1].map((copy) => (
                                <div
                                    className="marquee-group"
                                    key={copy}
                                    aria-hidden={copy === 1}
                                >
                                    {technologies.map(({ icon: Icon, name }) => (
                                        <div
                                            className="technology-item"
                                            key={name}
                                        >
                                            <Icon size={23} />
                                            {name}
                                        </div>
                                    ))}
                                </div>
                            ))}
                        </div>
                    </div>
                </section>

                <section
                    className="features-section section-space"
                    id="features"
                >
                    <div className="container">
                        <SectionHeading
                            label="THE INTELLIGENCE SUITE"
                            title="See your venture"
                            highlight="from every angle."
                            description="Explore the tools already available in Ventrivex, alongside concepts in development. Every conclusion remains traceable and founder-controlled."
                        />

                        <div className="bento-grid suite-grid">
                            {intelligenceModules.map(module => (
                                <FeatureCard
                                    key={module.title}
                                    className="suite-module"
                                    icon={module.icon}
                                    title={module.title}
                                    description={module.description}
                                >
                                    <div className="suite-module-preview">
                                        <span
                                            className={`suite-status ${module.status}`}
                                        >
                                            {module.status === "available"
                                                ? "Available now"
                                                : "In development"}
                                        </span>
                                        <ModulePreview type={module.preview} />
                                    </div>
                                </FeatureCard>
                            ))}
                        </div>
                    </div>
                </section>

                <section
                    className="workflow-section section-space"
                    id="workflow"
                >
                    <div className="container">
                        <SectionHeading
                            label="FROM IDEA TO EVIDENCE"
                            title="Less searching."
                            highlight="More thinking."
                            description="A transparent four-step workflow that puts founders in control."
                        />

                        <div className="workflow-grid">
                            {workflow.map((step, index) => (
                                <motion.article
                                    className="workflow-card"
                                    key={step.number}
                                    initial={reducedMotion ? false : {
                                        opacity: 0,
                                        y: 35
                                    }}
                                    whileInView={{ opacity: 1, y: 0 }}
                                    viewport={{ once: true }}
                                    transition={{
                                        duration: 0.5,
                                        delay: reducedMotion ? 0 : index * 0.12
                                    }}
                                >
                                    <div className="workflow-number">
                                        {step.number}
                                    </div>

                                    <div className="workflow-icon">
                                        <step.icon size={28} />
                                    </div>

                                    <h3>{step.title}</h3>
                                    <p>{step.description}</p>
                                </motion.article>
                            ))}
                        </div>
                    </div>
                </section>

                <section
                    className="philosophy-section section-space"
                    id="philosophy"
                >
                    <div className="container">
                        <motion.div
                            className="philosophy-panel"
                            initial={reducedMotion ? false : {
                                opacity: 0,
                                scale: 0.96
                            }}
                            whileInView={{ opacity: 1, scale: 1 }}
                            viewport={{ once: true }}
                            transition={{ duration: 0.8 }}
                        >
                            <div className="philosophy-glow" />

                            <div className="philosophy-icon">
                                <BrainCircuit size={38} />
                            </div>

                            <span className="section-label">
                                OUR PHILOSOPHY
                            </span>

                            <h2>
                                AI should not think
                                <br />
                                <span className="gradient-text">
                                    for founders.
                                </span>
                            </h2>

                            <p>
                                It should give founders the freedom
                                to think better. Ventrivex handles
                                repetitive research while you retain
                                the judgment, creativity and responsibility
                                behind every decision.
                            </p>

                            <div className="philosophy-tags">
                                <span>
                                    <ShieldCheck size={17} />
                                    Transparent evidence
                                </span>
                                <span>
                                    <Fingerprint size={17} />
                                    Human authority
                                </span>
                                <span>
                                    <Zap size={17} />
                                    Accessible AI
                                </span>
                            </div>
                        </motion.div>
                    </div>
                </section>

                <section className="final-cta section-space">
                    <div className="container">
                        <div className="cta-glow" />

                        <Sparkles size={32} />

                        <h2>
                            Your next big idea
                            <br />
                            <span className="gradient-text">
                                starts with a question.
                            </span>
                        </h2>

                        <p>
                            Stop guessing. Start investigating.
                        </p>

                        <a href="/studio" className="primary-button">
                            Start validating
                            <ArrowRight size={20} />
                        </a>

                        <small>
                            Built for founders. Designed for critical thinking.
                        </small>
                    </div>
                </section>
            </main>

            <Footer />
        </div>
    );
}
