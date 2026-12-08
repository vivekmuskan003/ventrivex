
import { motion, useReducedMotion } from "motion/react";

import {
    ArrowRight,
    ArrowUpRight,
    Sparkles,
    Search,
    Globe2,
    BrainCircuit,
    ShieldCheck,
    Fingerprint,
    FileChartColumn,
    CheckCircle2,
    ScanLine,
    Layers3,
    Zap,
    Network,
    Target,
    Database,
    CircleHelp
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
                                The intelligence behind your idea
                                <ArrowUpRight size={13} />
                            </motion.div>

                            <motion.h1 variants={heroAnimation}>
                                Great ideas
                                <br />
                                deserve better
                                <br />
                                <span className="gradient-text">
                                    evidence.
                                </span>
                            </motion.h1>

                            <motion.p
                                className="hero-description"
                                variants={heroAnimation}
                            >
                                Your AI-powered startup intelligence
                                workspace. Research markets, challenge
                                assumptions and turn uncertainty into
                                evidence-backed decisions.
                            </motion.p>

                            <motion.div
                                className="hero-actions"
                                variants={heroAnimation}
                            >
                                <a
                                    href="/studio"
                                    className="primary-button"
                                >
                                    Validate your idea
                                    <ArrowRight size={19} />
                                </a>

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
                                FOUNDERLENS INTELLIGENCE ENGINE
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
                            title="Everything you need to"
                            highlight="think smarter."
                            description="A specialized research workflow designed for founders who value evidence over assumptions."
                        />

                        <div className="bento-grid">
                            <FeatureCard
                                icon={Globe2}
                                title="Market Intelligence"
                                description="Explore your target market, discover emerging opportunities and organize relevant research."
                                className="bento-wide"
                            >
                                <div className="market-visual">
                                    {[
                                        ["Market landscape", Globe2],
                                        ["Customer needs", Target],
                                        ["Industry trends", Layers3]
                                    ].map(([name, Icon]) => (
                                        <div
                                            className="market-row"
                                            key={name}
                                        >
                                            <Icon size={18} />
                                            <span>{name}</span>
                                            <ArrowRight size={15} />
                                        </div>
                                    ))}
                                </div>
                            </FeatureCard>

                            <FeatureCard
                                icon={Search}
                                title="Competitor Discovery"
                                description="Identify existing solutions, compare positioning and discover potential market gaps."
                            >
                                <div className="competitor-visual">
                                    {[Layers3, Search, Globe2].map((Icon, i) => (
                                        <div key={i}>
                                            <Icon size={28} />
                                        </div>
                                    ))}
                                </div>
                            </FeatureCard>

                            <FeatureCard
                                icon={ShieldCheck}
                                title="Evidence Verification"
                                description="Inspect the sources behind important findings instead of trusting unsupported AI claims."
                            >
                                <div className="evidence-visual">
                                    <span>
                                        <CheckCircle2 size={17} />
                                        Source linked
                                    </span>
                                    <span>
                                        <CircleHelp size={17} />
                                        Needs review
                                    </span>
                                </div>
                            </FeatureCard>

                            <FeatureCard
                                icon={BrainCircuit}
                                title="Devil's Advocate"
                                description="Discover contradictory evidence, weaknesses and assumptions that could undermine your startup."
                                className="bento-wide"
                            >
                                <div className="critical-visual">
                                    <div className="critical-header">
                                        <BrainCircuit size={17} />
                                        Example assumption review
                                    </div>
                                    <p>
                                        Will customers pay for a solution
                                        when free alternatives exist?
                                    </p>
                                    <span>Requires founder validation</span>
                                </div>
                            </FeatureCard>

                            <FeatureCard
                                icon={Fingerprint}
                                title="Human Judgment"
                                description="Approve, reject or challenge research findings. Your decisions always remain yours."
                                className="bento-half"
                            >
                                <div className="review-visual">
                                    <span>Approve</span>
                                    <span>Challenge</span>
                                    <span>Reject</span>
                                </div>
                            </FeatureCard>

                            <FeatureCard
                                icon={FileChartColumn}
                                title="Actionable Reports"
                                description="Transform research into structured findings, open questions and practical validation experiments."
                                className="bento-half"
                            >
                                <div className="report-visual">
                                    <FileChartColumn size={35} />
                                    <div>
                                        <i />
                                        <i />
                                        <i />
                                    </div>
                                </div>
                            </FeatureCard>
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
                                to think better. FounderLens handles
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
