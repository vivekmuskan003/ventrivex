
import Project from "../models/Project.js";
import AppError from "../utils/AppError.js";
import asyncHandler from "../utils/asyncHandler.js";

export const createProject = asyncHandler(
    async (req, res) => {
        const project = await Project.create({
            ...req.body,
            owner: req.user._id
        });

        res.status(201).json({
            success: true,
            project
        });
    }
);

export const getProjects = asyncHandler(
    async (req, res) => {
        const projects = await Project.find({
            owner: req.user._id
        }).sort({
            updatedAt: -1
        });

        res.status(200).json({
            success: true,
            count: projects.length,
            projects
        });
    }
);

export const getProject = asyncHandler(
    async (req, res) => {
        const project = await Project.findOne({
            _id: req.params.id,
            owner: req.user._id
        });

        if (!project) {
            throw new AppError(
                "Project not found.",
                404
            );
        }

        res.status(200).json({
            success: true,
            project
        });
    }
);

export const updateProject = asyncHandler(
    async (req, res) => {
        const project = await Project.findOneAndUpdate(
            {
                _id: req.params.id,
                owner: req.user._id,
                status: "draft"
            },
            {
                $set: req.body
            },
            {
                returnDocument: "after",
                runValidators: true
            }
        );

        if (!project) {
            throw new AppError(
                "Project not found or is no longer editable.",
                404
            );
        }

        res.status(200).json({
            success: true,
            project
        });
    }
);

export const deleteProject = asyncHandler(
    async (req, res) => {
        const project = await Project.findOneAndDelete({
            _id: req.params.id,
            owner: req.user._id,
            status: { $ne: "researching" }
        });

        if (!project) {
            throw new AppError(
                "Project not found or cannot be deleted.",
                404
            );
        }

        res.status(200).json({
            success: true,
            message: "Project deleted successfully."
        });
    }
);
