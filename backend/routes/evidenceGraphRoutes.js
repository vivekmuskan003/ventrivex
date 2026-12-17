import express from "express";
import { protect } from "../middleware/authMiddleware.js";
import { getEvidenceGraph } from "../controllers/evidenceGraphController.js";

const router = express.Router();

router.use(protect);
router.get("/:id", getEvidenceGraph);

export default router;
