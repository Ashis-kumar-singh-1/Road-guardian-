import axiosClient from "./axiosClient";

const authService = {
  register: async (hospitalData) => {
    const response = await axiosClient.post("/auth/register", hospitalData);
    return response.data;
  },

  login: async (credentials) => {
    const response = await axiosClient.post("/auth/login", credentials);
    return response.data;
  },

  getAllHospitals: async () => {
    const response = await axiosClient.get("/auth");
    return response.data;
  },

  getHospitalById: async (id) => {
    const response = await axiosClient.get(`/auth/${id}`);
    return response.data;
  },

  updateHospital: async (id, hospitalData) => {
    const response = await axiosClient.put(`/auth/${id}`, hospitalData);
    return response.data;
  },

  deleteHospital: async (id) => {
    const response = await axiosClient.delete(`/auth/${id}`);
    return response.data;
  },

  logout: () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
  },

  getCurrentUser: () => {
    const userStr = localStorage.getItem("user");
    if (userStr) {
      return JSON.parse(userStr);
    }
    return null;
  },

  isAuthenticated: () => {
    return !!localStorage.getItem("token");
  },
};

export default authService;