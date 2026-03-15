import axios from "axios";

export const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "http://localhost:3333/api",
  withCredentials: true,
});

export function getApiError(e, fallback = "Erro inesperado") {
  if (axios.isAxiosError(e)) return e?.response?.data?.message || e.message || fallback;
  return fallback;
}
