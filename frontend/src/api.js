import axios from "axios";

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "",
  timeout: 120000,
});

export const getHealth = () => api.get("/api/health").then((r) => r.data);
export const getClasses = () => api.get("/api/classes").then((r) => r.data);

export const predictLeaf = (file, crop = "") => {
  const form = new FormData();
  form.append("image", file);
  if (crop) form.append("crop", crop);
  return api.post("/api/predict", form).then((r) => r.data);
};

export const getHistory = () => api.get("/api/history").then((r) => r.data);
export const deleteHistory = (id) => api.delete(`/api/history/${id}`).then((r) => r.data);

// image URLs from the backend are relative; prefix when a custom API URL is set
export const fileUrl = (path) => (import.meta.env.VITE_API_URL || "") + path;
