
import axios from "axios";

const api = axios.create({
    baseURL: "/api",

    withCredentials: true,

    timeout: 15000,

    headers: {
        "Content-Type": "application/json"
    }
});

export function getErrorMessage(error) {
    return (
        error.response?.data?.message ||
        error.message ||
        "Something went wrong."
    );
}

export default api;
