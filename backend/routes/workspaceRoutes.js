import express from "express";

import {
    protect
} from "../middleware/authMiddleware.js";

import {
    getWorkspace,
    getResearchHistory,
    getReports,
    getArchivedReport
} from "../controllers/workspaceController.js";

const router = express.Router();

router.use(protect);

router.get("/", getWorkspace);

router.get("/history", getResearchHistory);

router.get("/reports", getReports);

router.get("/reports/:id", getArchivedReport);

export default router;