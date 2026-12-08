import api from "./api";

export const researchService = {
    async start(projectId) {
        const response = await api.post(
            `/research/${projectId}/start`,
            {
                consent: true
            }
        );

        return response.data;
    },

    async get(projectId) {
        const response = await api.get(
            `/research/${projectId}`
        );

        return response.data.run;
    },

    async getUsage(projectId) {
        const response = await api.get(
            `/research/${projectId}/usage`
        );

        return response.data.usage;
    }
};