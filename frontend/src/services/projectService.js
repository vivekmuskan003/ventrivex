
import api from "./api";

export const projectService = {
    async getAll() {
        const response = await api.get("/projects");

        return response.data.projects;
    },

    async getById(id) {
        const response = await api.get(`/projects/${id}`);

        return response.data.project;
    },

    async create(data) {
        const response = await api.post(
            "/projects",
            data
        );

        return response.data.project;
    },

    async update(id, data) {
        const response = await api.patch(
            `/projects/${id}`,
            data
        );

        return response.data.project;
    },

    async remove(id) {
        await api.delete(`/projects/${id}`);
    }
};
