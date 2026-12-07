import axios from "axios";

export const api = axios.create({
  // Default ke "/api" agar request lewat reverse proxy vercel.json (prod) & Vite proxy (lokal)
  baseURL: import.meta.env.VITE_API_BASE_URL || "/api",
  withCredentials: true,
  headers: {
    "Content-Type": "application/json",
  },
  timeout: 15000,
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    const message =
      error?.response?.data?.message ||
      error.message ||
      "Terjadi kesalahan koneksi ke server.";
    const err = new Error(message);
    err.status = error?.response?.status;
    return Promise.reject(err);
  },
);
