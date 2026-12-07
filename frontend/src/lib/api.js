import axios from "axios";

const API_URL = import.meta.env.VITE_API_URL || "/api";
export const API_ORIGIN = /^https?:\/\//i.test(API_URL) ? new URL(API_URL).origin : "";

const api = axios.create({
  baseURL: API_URL,
  headers: { "Content-Type": "application/json" },
  timeout: 30000,
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem("playnest_token");
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401 && !String(error.config?.url || "").includes("/auth/login")) {
      window.dispatchEvent(new CustomEvent("playnest:unauthorized"));
    }
    return Promise.reject(error);
  }
);

/** Resolves product image paths for local seeds, uploaded files and external URLs. */
export const resolveImage = (src) => {
  if (!src) return "/images/placeholder.svg";
  if (/^(https?:|data:|blob:)/i.test(src) || src.startsWith("/images/")) return src;
  if (src.startsWith("/uploads/")) return `${API_ORIGIN}${src}`;
  return src;
};

export const getErrorMessage = (error, fallback = "Something went wrong. Please try again.") =>
  error?.response?.data?.message || error?.response?.data?.errors?.[0]?.message || error?.message || fallback;

export default api;
