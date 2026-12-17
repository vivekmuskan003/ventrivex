import express from "express";
import { rateLimit } from "express-rate-limit";
import { protect } from "../middleware/authMiddleware.js";
import {
    addBoardroomIntervention,
    endBoardroom,
    followUpBoardroom,
    getBoardroomSession,
    getLatestBoardroom,
    startBoardroom
} from "../controllers/boardroomController.js";

const router = express.Router();

const boardroomLimiter = rateLimit({
    windowMs: 60 * 60 * 1000,
    limit: 6,
    standardHeaders: "draft-7",
    legacyHeaders: false,
    message: {
        success: false,
        message: "Boardroom request limit reached."
    }
});

router.use(protect);

router.post("/:id/start", boardroomLimiter, startBoardroom);
router.get("/:id/latest", getLatestBoardroom);
router.get("/session/:sessionId", getBoardroomSession);
router.post(
    "/session/:sessionId/interventions",
    addBoardroomIntervention
);
router.post(
    "/session/:sessionId/follow-up",
    boardroomLimiter,
    followUpBoardroom
);
router.post(
    "/session/:sessionId/end",
    endBoardroom
);

export default router;
