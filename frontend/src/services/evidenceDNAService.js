import api from "./api";

export const evidenceDNAService = {
    async getGraph(projectId, runId) {
        const response = await api.get(
            `/evidence-dna/${projectId}`,
            {
                params: runId ? { runId } : {}
            }
        );

        return response.data.graph;
    }
};
