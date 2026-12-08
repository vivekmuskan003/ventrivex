
import {
    Aperture,
    ArrowUpRight,
    Heart
} from "lucide-react";

import "../../styles/footer.css";

export default function Footer() {
    return (
        <footer className="footer">
            <div className="container">
                <div className="footer-main">
                    <div className="footer-brand">
                        <a href="/" className="brand">
                            <div className="brand-icon">
                                <Aperture size={25} />
                            </div>

                            <span>
                                Founder
                                <span className="brand-accent">
                                    Lens
                                </span>
                            </span>
                        </a>

                        <p>
                            Great ideas deserve better evidence.
                            An intelligence workspace designed to
                            help founders think better.
                        </p>
                    </div>

                    <div className="footer-column">
                        <h4>Product</h4>
                        <a href="#features">Features</a>
                        <a href="#workflow">How it works</a>
                        <a href="/studio">Idea Studio</a>
                    </div>

                    <div className="footer-column">
                        <h4>Principles</h4>
                        <a href="#philosophy">Human judgment</a>
                        <a href="#philosophy">Responsible AI</a>
                        <a href="#philosophy">Open access</a>
                    </div>

                    <div className="footer-column">
                        <h4>Challenge</h4>

                        <a
                            href="https://ai-agents-founders-hetic-26.devpost.com/"
                            target="_blank"
                            rel="noopener noreferrer"
                        >
                            HETIC 2026
                            <ArrowUpRight size={13} />
                        </a>
                    </div>
                </div>

                <div className="footer-watermark" aria-hidden="true">
                    FounderLens
                </div>

                <div className="footer-bottom">
                    <span>
                        © {new Date().getFullYear()} FounderLens.
                    </span>

                    <span>
                        Built with <Heart size={13} /> for founders.
                    </span>
                </div>
            </div>
        </footer>
    );
}
