
import jwt from "jsonwebtoken";
import { env } from "../config/env.js";

export const COOKIE_NAME = "founderlens_session";

export function generateToken(userId) {
    return jwt.sign(
        { sub: userId.toString() },
        env.JWT_SECRET,
        {
            expiresIn: env.JWT_EXPIRES_IN,
            algorithm: "HS256",
            issuer: "founderlens",
            audience: "founderlens-api"
        }
    );
}

export function verifyToken(token) {
    return jwt.verify(token, env.JWT_SECRET, {
        algorithms: ["HS256"],
        issuer: "founderlens",
        audience: "founderlens-api"
    });
}

export function cookieOptions() {
    return {
        httpOnly: true,

        secure:
            env.NODE_ENV === "production" ||
            env.COOKIE_SAME_SITE === "none",

        sameSite: env.COOKIE_SAME_SITE,

        path: "/"
    };
}

export function sendAuthCookie(res, userId) {
    const token = generateToken(userId);

    res.cookie(COOKIE_NAME, token, {
        ...cookieOptions(),

        maxAge:
            env.COOKIE_MAX_AGE_DAYS *
            24 * 60 * 60 * 1000
    });
}

export function clearAuthCookie(res) {
    res.clearCookie(
        COOKIE_NAME,
        cookieOptions()
    );
}
