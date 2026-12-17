import api from "./api";

export const boardroomService = {
    async start(projectId, payload) {
        const response = await api.post(
            `/boardroom/${projectId}/start`,
            payload
        );

        return response.data;
    },

    async getLatest(projectId, runId) {
        const response = await api.get(
            `/boardroom/${projectId}/latest`,
            {
                params: { runId }
            }
        );

        return response.data.session;
    },

    async getSession(sessionId) {
        const response = await api.get(
            `/boardroom/session/${sessionId}`
        );

        return response.data.session;
    },

    async intervene(sessionId, payload) {
        const response = await api.post(
            `/boardroom/session/${sessionId}/interventions`,
            payload
        );

        return response.data.intervention;
    },

    async followUp(sessionId, payload) {
        const response = await api.post(
            `/boardroom/session/${sessionId}/follow-up`,
            payload
        );

        return response.data.intervention;
    },

    async end(sessionId) {
        const response = await api.post(
            `/boardroom/session/${sessionId}/end`
        );

        return response.data;
    }
};
