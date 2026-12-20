import axios from "axios";

// One axios instance used by every page
const api = axios.create({
  baseURL: "http://localhost:5000/api",
});

// Attach the JWT to every request automatically
api.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

export default api;
