
import mongoose from "mongoose";

import app from "./app.js";
import connectDB from "./config/db.js";
import { env } from "./config/env.js";
import ResearchRun from "./models/ResearchRun.js";
import Project from "./models/Project.js";

await connectDB();
await ResearchRun.init();

await ResearchRun.updateMany(
    { active: true },
    {
        $set: {
            active: false,
            status: "failed",
            error: "Research interrupted by server restart.",
            finishedAt: new Date()
        }
    }
);

await Project.updateMany(
    { status: "researching" },
    {
        $set: {
            status: "failed"
        }
    }
);

const server = app.listen(env.PORT, "0.0.0.0", () => {
    console.log("");
    console.log("================================");
    console.log("       VENTRIVEX BACKEND");
    console.log("================================");
    console.log(`Port: ${env.PORT}`);
    console.log(`Mode: ${env.NODE_ENV}`);
    console.log(`Client: ${env.CLIENT_URL}`);
    console.log("================================");
});

async function shutdown() {
    server.close(async () => {
        await mongoose.disconnect();
        process.exit(0);
    });
}

process.on("SIGINT", shutdown);
process.on("SIGTERM", shutdown);
