
import mongoose from "mongoose";
import { env } from "./env.js";

export default async function connectDB() {
    try {
        const connection = await mongoose.connect(
            env.MONGODB_URI,
            {
                serverSelectionTimeoutMS: 10000
            }
        );

        console.log(
            `MongoDB connected: ${connection.connection.name}`
        );

        return connection;
    } catch (error) {
        console.error(
            "MongoDB connection failed:",
            error.name
        );

        process.exit(1);
    }
}
