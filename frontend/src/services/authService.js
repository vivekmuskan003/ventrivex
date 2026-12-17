import api from "./api";

let currentUserRequest = null;

export const authService = {
    async register(data) {
        const response = await api.post(
            "/auth/register",
            data
        );

        return response.data.user;
    },

    async login(data) {
        const response = await api.post(
            "/auth/login",
            data
        );

        return response.data.user;
    },

    async logout() {
        await api.post("/auth/logout");
    },

    getMe() {
        if (!currentUserRequest) {
            currentUserRequest = api.get("/auth/me")
                .then(response => response.data.user)
                .finally(() => {
                    currentUserRequest = null;
                });
        }

        return currentUserRequest;
    }
};