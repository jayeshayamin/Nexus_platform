import axios, { AxiosRequestHeaders, InternalAxiosRequestConfig } from "axios";

const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || "http://localhost:5000/api";

const api = axios.create({
  baseURL: API_BASE_URL,
});

api.interceptors.request.use((config: InternalAxiosRequestConfig) => {
  const token = localStorage.getItem("token");
  if (token) {
    if (!config.headers) {
      config.headers = {} as AxiosRequestHeaders;
    }
    (config.headers as AxiosRequestHeaders).Authorization = `Bearer ${token}`;
  }
  return config;
});

export const authAPI = {
  register: (data: {
    name: string;
    email: string;
    password: string;
    role: string;
  }) => api.post("/auth/register", data),
  login: (data: { email: string; password: string }) =>
    api.post("/auth/login", data),
  sendOTP: (data: { email: string }) => api.post("/auth/send-otp", data),
  verifyOTP: (data: { email: string; otp: string }) =>
    api.post("/auth/verify-otp", data),
};

export const userAPI = {
  getProfile: () => api.get("/users/profile"),
  updateProfile: (data: any) => api.put("/users/profile", data),
};

export const meetingAPI = {
  createMeeting: (data: any) => api.post("/meetings", data),
  getMeetings: () => api.get("/meetings"),
  updateMeeting: (id: string, data: any) => api.put(`/meetings/${id}`, data),
};

export const documentAPI = {
  uploadDocument: (data: FormData) => api.post("/documents", data),
  getDocuments: () => api.get("/documents"),
  signDocument: (id: string, data: any) =>
    api.post(`/documents/${id}/sign`, data),
};

export const paymentAPI = {
  createIntent: (data: any) => api.post("/payments/create-intent", data),
  getHistory: () => api.get("/payments/history"),
};

export default api;
