import express from "express";

import {
    protect
} from "../middleware/authMiddleware.js";

import {
    getCriticalAnalysis
} from "../controllers/criticalThinkingController.js";

const router = express.Router();

router.use(protect);

router.get("/:id", getCriticalAnalysis);

export default router;