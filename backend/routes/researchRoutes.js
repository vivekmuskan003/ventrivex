
import express from "express";

import { rateLimit } from "express-rate-limit";

import {
    protect
} from "../middleware/authMiddleware.js";

import {
    startResearch,
    getResearch,
    getResearchUsage
} from "../controllers/researchController.js";

const router = express.Router();

const researchLimiter = rateLimit({
    windowMs: 60 * 60 * 1000,
    limit: 5,

    standardHeaders: "draft-7",
    legacyHeaders: false,

    message: {
        success: false,
        message: "Research request limit reached."
    }
});

router.use(protect);

router.post(
    "/:id/start",
    researchLimiter,
    startResearch
);

router.get(
    "/:id",
    getResearch
);

router.get(
    "/:id/usage",
    getResearchUsage
);

export default router;
