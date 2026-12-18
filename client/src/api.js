import axios from "axios";

const api = axios.create({ baseURL: import.meta.env.VITE_API_URL });

api.interceptors.request.use((config) => {
  const token = localStorage.getItem("luna_token");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export const money = (n) => `${Number(n).toFixed(2)} TND`;


const API_ORIGIN = (import.meta.env.VITE_API_URL || "").replace(/\/api\/?$/, "");
export const imgUrl = (path) => (path && path.startsWith("/api/") ? API_ORIGIN + path : path);

export default api;