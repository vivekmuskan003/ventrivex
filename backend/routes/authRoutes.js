
import express from "express";
import { rateLimit } from "express-rate-limit";

import {
    register,
    login,
    logout,
    getMe
} from "../controllers/authController.js";

import {
    protect,
    optionalAuth
} from "../middleware/authMiddleware.js";
import validate from "../middleware/validate.js";

import {
    registerSchema,
    loginSchema
} from "../validators/authValidator.js";

const router = express.Router();

const authLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 20,

    standardHeaders: "draft-7",
    legacyHeaders: false,

    message: {
        success: false,
        message: "Too many attempts. Please try again later."
    }
});

router.post(
    "/register",
    authLimiter,
    validate(registerSchema),
    register
);

router.post(
    "/login",
    authLimiter,
    validate(loginSchema),
    login
);

router.post("/logout", logout);

router.get("/me", optionalAuth, getMe);

export default router;
