import api from "./api";

export const criticalThinkingService = {
    async getAnalysis(projectId) {
        const response = await api.get(
            `/critical-thinking/${projectId}`
        );

        return response.data.analysis;
    }
};