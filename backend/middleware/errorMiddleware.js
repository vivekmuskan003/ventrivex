
import { env } from "../config/env.js";

export function notFound(req, res) {
    res.status(404).json({
        success: false,
        message: "API endpoint not found."
    });
}

export function errorHandler(err, req, res, next) {
    if (res.headersSent) {
        return next(err);
    }

    let statusCode = err.statusCode || err.status || 500;

    let message = err.isOperational
        ? err.message
        : "Something went wrong.";

    if (err.name === "CastError") {
        statusCode = 400;
        message = "Invalid resource identifier.";
    }

    if (err.name === "ValidationError") {
        statusCode = 400;
        message = "Database validation failed.";
    }

    if (err.code === 11000) {
        statusCode = 409;
        message = "An account with this email already exists.";
    }

    if (err.type === "entity.parse.failed") {
        statusCode = 400;
        message = "Invalid JSON request.";
    }

    if (env.NODE_ENV === "development") {
        console.error(
            `[${statusCode}] ${err.name}`
        );
    }

    res.status(statusCode).json({
        success: false,
        message
    });
}
