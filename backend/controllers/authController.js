
import User from "../models/User.js";
import AppError from "../utils/AppError.js";
import asyncHandler from "../utils/asyncHandler.js";

import {
    sendAuthCookie,
    clearAuthCookie
} from "../utils/token.js";

function publicUser(user) {
    return {
        id: user._id.toString(),
        name: user.name,
        email: user.email,
        createdAt: user.createdAt
    };
}

export const register = asyncHandler(
    async (req, res) => {
        const { name, email, password } = req.body;

        const existingUser = await User.findOne({
            email
        });

        if (existingUser) {
            throw new AppError(
                "An account with this email already exists.",
                409
            );
        }

        const user = await User.create({
            name,
            email,
            password
        });

        sendAuthCookie(res, user._id);

        res.status(201).json({
            success: true,
            message: "Account created successfully.",
            user: publicUser(user)
        });
    }
);

export const login = asyncHandler(
    async (req, res) => {
        const { email, password } = req.body;

        const user = await User.findOne({
            email
        }).select("+password");

        if (
            !user ||
            !(await user.comparePassword(password))
        ) {
            throw new AppError(
                "Invalid email or password.",
                401
            );
        }

        sendAuthCookie(res, user._id);

        res.status(200).json({
            success: true,
            message: "Login successful.",
            user: publicUser(user)
        });
    }
);

export const logout = asyncHandler(
    async (req, res) => {
        clearAuthCookie(res);

        res.status(200).json({
            success: true,
            message: "Logged out successfully."
        });
    }
);

export const getMe = asyncHandler(
    async (req, res) => {
        res.status(200).json({
            success: true,
            user: req.user
                ? publicUser(req.user)
                : null
        });
    }
);
