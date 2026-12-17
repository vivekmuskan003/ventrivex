
import User from "../models/User.js";
import AppError from "../utils/AppError.js";
import asyncHandler from "../utils/asyncHandler.js";

import {
    COOKIE_NAME,
    verifyToken,
    clearAuthCookie
} from "../utils/token.js";

export const protect = asyncHandler(
    async (req, res, next) => {
        const token = req.cookies[COOKIE_NAME];

        if (!token) {
            throw new AppError(
                "Please log in to continue.",
                401
            );
        }

        let decoded;

        try {
            decoded = verifyToken(token);
        } catch {
            throw new AppError(
                "Invalid or expired session.",
                401
            );
        }

        const user = await User.findById(decoded.sub);

        if (!user) {
            throw new AppError(
                "User account not found.",
                401
            );
        }

        req.user = user;

        next();
    }
);

export const optionalAuth = asyncHandler(
    async (req, res, next) => {
        const token = req.cookies[COOKIE_NAME];

        if (!token) {
            req.user = null;
            return next();
        }

        let decoded;

        try {
            decoded = verifyToken(token);
        } catch (error) {
            if (
                ![
                    "JsonWebTokenError",
                    "TokenExpiredError",
                    "NotBeforeError"
                ].includes(error.name)
            ) {
                throw error;
            }

            clearAuthCookie(res);
            req.user = null;
            return next();
        }

        const user = await User.findById(decoded.sub);

        if (!user) {
            clearAuthCookie(res);
            req.user = null;
            return next();
        }

        req.user = user;
        next();
    }
);
