
import express from "express";

import {
    createProject,
    getProjects,
    getProject,
    updateProject,
    deleteProject
} from "../controllers/projectController.js";

import { protect } from "../middleware/authMiddleware.js";

import validate from "../middleware/validate.js";

import {
    createProjectSchema,
    updateProjectSchema
} from "../validators/projectValidator.js";

const router = express.Router();

router.use(protect);

router.route("/")
    .get(getProjects)
    .post(
        validate(createProjectSchema),
        createProject
    );

router.route("/:id")
    .get(getProject)
    .patch(
        validate(updateProjectSchema),
        updateProject
    )
    .delete(deleteProject);

export default router;
