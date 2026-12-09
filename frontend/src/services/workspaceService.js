import api from "./api";

export const workspaceService = {
    async getWorkspace() {
        const { data } = await api.get("/workspace");
        return data;
    },

    async getHistory(projectId) {
        const { data } = await api.get(
            "/workspace/history",
            {
                params: projectId
                    ? { projectId }
                    : {}
            }
        );

        return data.runs;
    },

    async getReports() {
        const { data } = await api.get(
            "/workspace/reports"
        );

        return data.reports;
    },

    async getArchivedReport(id) {
        const { data } = await api.get(
            `/workspace/reports/${id}`
        );

        return data.report;
    }
};