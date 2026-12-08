
import { z } from "zod";

const agentSchema = z.array(
    z.enum([
        "market",
        "competitor",
        "customer",
        "critic",
        "evidence"
    ])
)
.min(3)
.max(5)
.refine(
    (agents) =>
        new Set(agents).size === agents.length,
    "Duplicate agents are not allowed"
)
.refine(
    (agents) =>
        agents.includes("critic") &&
        agents.includes("evidence") &&
        agents.some((agent) =>
            ["market", "competitor", "customer"].includes(agent)
        ),
    "Select a research agent and both required agents"
);

export const createProjectSchema = z.object({
    name: z.string().trim().min(2).max(100),

    description: z.string().trim().min(20).max(2000),

    problem: z.string().trim().min(1).max(1500),

    solution: z.string().trim().min(1).max(1500),

    industry: z.string().trim().min(1).max(100),

    audience: z.string().trim().min(1).max(1000),

    geography: z.string().trim().min(1).max(200),

    businessModel: z.string().trim().max(100)
        .default("Undecided"),

    assumptions: z.array(
        z.string().trim().min(1).max(500)
    ).min(1).max(10),

    researchDepth: z.enum([
        "quick",
        "standard",
        "deep"
    ]).default("standard"),

    agents: agentSchema,

    researchQuestion: z.string().trim().max(1000)
        .default("")
}).strict();

export const updateProjectSchema =
    createProjectSchema.partial().refine(
        (data) => Object.keys(data).length > 0,
        "Provide at least one field to update"
    );
