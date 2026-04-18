// services/authService.js
import axiosClient from "./axiosClient";

const authService = {
  // Register new hospital
  register: async (hospitalData) => {
    const response = await axiosClient.post("/auth/register", hospitalData);
    return response.data;
  },

  // Login hospital
  login: async (credentials) => {
    const response = await axiosClient.post("/auth/login", credentials);
    return response.data;
  },

  // Get all hospitals (protected route)
  getAllHospitals: async () => {
    const response = await axiosClient.get("/auth");
    return response.data;
  },

  // Get single hospital by ID
  getHospitalById: async (id) => {
    const response = await axiosClient.get(`/auth/${id}`);
    return response.data;
  },

  // Update hospital
  updateHospital: async (id, hospitalData) => {
    const response = await axiosClient.put(`/auth/${id}`, hospitalData);
    return response.data;
  },

  // Delete hospital
  deleteHospital: async (id) => {
    const response = await axiosClient.delete(`/auth/${id}`);
    return response.data;
  },

  // Logout
  logout: () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
  },

  // Get current user
  getCurrentUser: () => {
    const userStr = localStorage.getItem("user");
    if (userStr) {
      return JSON.parse(userStr);
    }
    return null;
  },

  // Check if user is authenticated
  isAuthenticated: () => {
    return !!localStorage.getItem("token");
  },
};

export default authService;