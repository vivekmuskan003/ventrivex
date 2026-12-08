import express from "express";

import {
    protect
} from "../middleware/authMiddleware.js";

import {
    getReview,
    finalizeReview,
    getReport
} from "../controllers/humanReviewController.js";

const router = express.Router();

router.use(protect);

router.get("/:id", getReview);

router.post("/:id/finalize", finalizeReview);

router.get("/:id/report", getReport);

export default router;