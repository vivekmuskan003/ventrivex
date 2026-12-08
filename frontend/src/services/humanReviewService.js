import api from "./api";

export const humanReviewService = {
    async getReview(projectId) {
        const response = await api.get(
            `/human-review/${projectId}`
        );

        return response.data;
    },

    async finalize(projectId, payload) {
        const response = await api.post(
            `/human-review/${projectId}/finalize`,
            payload
        );

        return response.data;
    },

    async getReport(projectId) {
        const response = await api.get(
            `/human-review/${projectId}/report`
        );

        return response.data.report;
    }
};