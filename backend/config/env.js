
import dotenv from "dotenv";
import { z } from "zod";

dotenv.config();

const booleanFlag = z.enum([
    "true",
    "false"
]).default("true").transform(value => value === "true");

const envSchema = z.object({
    NODE_ENV: z.enum([
        "development",
        "production",
        "test"
    ]).default("development"),

    PORT: z.coerce.number()
        .int()
        .min(1)
        .max(65535)
        .default(5000),

    MONGODB_URI: z.string().min(1),

    JWT_SECRET: z.string().min(64),

    JWT_EXPIRES_IN: z.string().default("7d"),

    COOKIE_MAX_AGE_DAYS: z.coerce.number()
        .int()
        .positive()
        .default(7),

    COOKIE_SAME_SITE: z.enum([
        "lax",
        "strict",
        "none"
    ]).default("lax"),

    CLIENT_URL: z.string().url(),

    BCRYPT_ROUNDS: z.coerce.number()
        .int()
        .min(10)
        .max(14)
        .default(12),
    PRIMARY_AI_PROVIDER: z.enum([
        "groq",
        "gemini"
    ]).default("groq"),

    FALLBACK_AI_PROVIDER: z.enum([
        "groq",
        "gemini"
    ]).default("gemini"),

    GROQ_API_KEY: z.string().optional(),
    GROQ_MODEL: z.string().optional(),

    GEMINI_API_KEY: z.string().optional(),
    GEMINI_MODEL: z.string().optional(),

    AI_TEMPERATURE: z.coerce.number()
        .min(0).max(1).default(0.2),

    AI_MAX_TOKENS: z.coerce.number()
        .int().positive().default(1024),

    AI_TIMEOUT_MS: z.coerce.number()
        .int().positive().default(60000),

    AI_MAX_RETRIES: z.coerce.number()
        .int().min(0).max(2).default(1),

    TAVILY_API_KEY: z.string().min(1),

    SEARCH_MAX_RESULTS: z.coerce.number()
        .int().min(1).max(10).default(3),

    SEARCH_TIMEOUT_MS: z.coerce.number()
        .int().positive().default(20000),

    MAX_LLM_CALLS_PER_RUN: z.coerce.number()
        .int().positive().default(12),

    MAX_SEARCH_CALLS_PER_RUN: z.coerce.number()
        .int().positive().default(9),

    MAX_CONCURRENT_RESEARCH_RUNS: z.coerce.number()
        .int().min(1).max(3).default(1),

    ENABLE_BOARDROOM: booleanFlag,

    ENABLE_EVIDENCE_DNA: booleanFlag,

    MAX_BOARDROOM_LLM_CALLS: z.coerce.number()
        .int().min(2).max(8).default(8),

    MAX_BOARDROOM_FOLLOW_UPS: z.coerce.number()
        .int().min(0).max(5).default(3)
});

const result = envSchema.safeParse(process.env);

if (!result.success) {
    console.error("Invalid environment configuration:");

    result.error.issues.forEach((issue) => {
        console.error(
            `${issue.path.join(".")}: ${issue.message}`
        );
    });

    process.exit(1);
}

export const env = result.data;
