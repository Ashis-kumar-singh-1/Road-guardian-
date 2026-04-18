
  import axios from "axios";

  const axiosClient = axios.create({
    baseURL: "http://localhost:5000/api", // Change this to your backend URL
    headers: {
      "Content-Type": "application/json",
    },
  });

  axiosClient.interceptors.request.use(
    (config) => {
      const token = localStorage.getItem("token");
      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
      }
      return config;
    },
    (error) => {
      return Promise.reject(error);
    }
  );


  axiosClient.interceptors.response.use(
    (response) => {
      return response;
    },
    (error) => {
      if (error.response?.status === 401) {

        localStorage.removeItem("token");
        localStorage.removeItem("user");
        window.location.href = "/";
      }
      return Promise.reject(error);
    }
  );

  export default axiosClient;