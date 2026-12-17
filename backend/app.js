
import express from "express";
import cors from "cors";
import helmet from "helmet";
import cookieParser from "cookie-parser";
import { rateLimit } from "express-rate-limit";
import mongoose from "mongoose";

import { env } from "./config/env.js";

import authRoutes from "./routes/authRoutes.js";
import projectRoutes from "./routes/projectRoutes.js";

import AppError from "./utils/AppError.js";
import researchRoutes from "./routes/researchRoutes.js";

import {
    notFound,
    errorHandler
} from "./middleware/errorMiddleware.js";
import criticalThinkingRoutes
    from "./routes/criticalThinkingRoutes.js";
import humanReviewRoutes
    from "./routes/humanReviewRoutes.js";
import workspaceRoutes from "./routes/workspaceRoutes.js";
import boardroomRoutes from "./routes/boardroomRoutes.js";
import evidenceGraphRoutes from "./routes/evidenceGraphRoutes.js";

const app = express();

app.disable("x-powered-by");

if (env.NODE_ENV === "production") {
    app.set("trust proxy", 1);
}

app.use(helmet());

app.use(cors({
    origin: env.CLIENT_URL,
    credentials: true,

    methods: [
        "GET",
        "POST",
        "PATCH",
        "DELETE",
        "OPTIONS"
    ],

    allowedHeaders: ["Content-Type"]
}));

app.use(express.json({
    limit: "100kb"
}));

app.use(cookieParser());

app.use("/api", rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 300,

    standardHeaders: "draft-7",
    legacyHeaders: false,

    message: {
        success: false,
        message: "Too many requests."
    }
}));

app.use("/api", (req, res, next) => {
    const safeMethods = [
        "GET",
        "HEAD",
        "OPTIONS"
    ];

    if (!safeMethods.includes(req.method)) {
        if (req.get("origin") !== env.CLIENT_URL) {
            return next(
                new AppError("Untrusted request origin.", 403)
            );
        }
    }

    next();
});

app.get("/api/health", (req, res) => {
    const connected =
        mongoose.connection.readyState === 1;

    res.status(connected ? 200 : 503).json({
        success: connected,
        service: "Ventrivex API",
        database: connected
            ? "connected"
            : "disconnected",

        timestamp: new Date().toISOString()
    });
});

app.use("/api/auth", authRoutes);

app.use("/api/projects", projectRoutes);
app.use("/api/research", researchRoutes);
app.use(
    "/api/critical-thinking",
    criticalThinkingRoutes
);
app.use(
    "/api/human-review",
    humanReviewRoutes
);
app.use("/api/workspace", workspaceRoutes);
app.use("/api/boardroom", boardroomRoutes);
app.use("/api/evidence-dna", evidenceGraphRoutes);
app.use(notFound);

app.use(errorHandler);

export default app;
