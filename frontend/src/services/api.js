
import axios from "axios";

const api = axios.create({
    baseURL: import.meta.env.VITE_API_URL,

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
