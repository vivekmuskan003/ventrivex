
import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import {
    Aperture,
    ArrowUpRight,
    Menu,
    X
} from "lucide-react";

import "../../styles/navbar.css";

const links = [
    { name: "Features", href: "#features" },
    { name: "How it works", href: "#workflow" },
    { name: "Our philosophy", href: "#philosophy" }
];

export default function Navbar() {
    const [scrolled, setScrolled] = useState(false);
    const [menuOpen, setMenuOpen] = useState(false);

    useEffect(() => {
        const handleScroll = () => {
            setScrolled(window.scrollY > 40);
        };

        handleScroll();

        window.addEventListener("scroll", handleScroll, {
            passive: true
        });

        return () => {
            window.removeEventListener("scroll", handleScroll);
        };
    }, []);

    return (
        <motion.header
            initial={{ y: -100, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ duration: 0.8 }}
            className={`navbar ${scrolled ? "scrolled" : ""}`}
        >
            <a href="/" className="brand">
                <div className="brand-icon">
                    <Aperture size={25} />
                </div>

                <span>
                    Founder<span className="brand-accent">Lens</span>
                </span>
            </a>

            <nav className="desktop-nav">
                {links.map((link) => (
                    <a key={link.name} href={link.href}>
                        {link.name}
                    </a>
                ))}
            </nav>

            <a href="/dashboard" className="nav-cta">
                Launch workspace
                <ArrowUpRight size={16} />
            </a>

            <button
                className="mobile-menu-button"
                aria-label={menuOpen ? "Close menu" : "Open menu"}
                aria-expanded={menuOpen}
                onClick={() => setMenuOpen(!menuOpen)}
            >
                {menuOpen ? <X /> : <Menu />}
            </button>

            <AnimatePresence>
                {menuOpen && (
                    <motion.nav
                        className="mobile-nav"
                        initial={{ opacity: 0, y: -10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -10 }}
                    >
                        {links.map((link) => (
                            <a
                                key={link.name}
                                href={link.href}
                                onClick={() => setMenuOpen(false)}
                            >
                                {link.name}
                            </a>
                        ))}

                        <a href="/dashboard">
                            Launch workspace
                        </a>
                    </motion.nav>
                )}
            </AnimatePresence>
        </motion.header>
    );
}
