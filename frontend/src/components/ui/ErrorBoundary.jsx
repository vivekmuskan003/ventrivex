import { Component } from "react";

import {
    AlertTriangle,
    RefreshCw,
    Home
} from "lucide-react";

export default class ErrorBoundary extends Component {
    constructor(props) {
        super(props);

        this.state = {
            hasError: false
        };
    }

    static getDerivedStateFromError() {
        return {
            hasError: true
        };
    }

    componentDidCatch(error) {
        console.error(
            "FounderLens interface error:",
            error.name
        );
    }

    render() {
        if (this.state.hasError) {
            return (
                <div className="fl-error-page">
                    <AlertTriangle size={50} />

                    <h1>Something went wrong.</h1>

                    <p>
                        FounderLens encountered an unexpected
                        interface error.
                    </p>

                    <button
                        className="fl-primary-button"
                        onClick={() =>
                            window.location.reload()
                        }
                    >
                        <RefreshCw size={18} />
                        Reload application
                    </button>

                    <a href="/">
                        <Home size={18} />
                        Return home
                    </a>
                </div>
            );
        }

        return this.props.children;
    }
}