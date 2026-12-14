import axios from "axios";
import { decryptData } from "../Screens/localStorageUtils";
import { API_BASE_URL, API_TIMEOUT_MS, ROUTES } from "../config/appConfig";

const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: API_TIMEOUT_MS,
});

// Request Interceptor
api.interceptors.request.use(
  (config) => {
    const data = decryptData();

    if (data?.token) {
      config.headers.Authorization = `Bearer ${data.token}`;
    }

    return config;
  },
  (error) => Promise.reject(error)
);

// Response Interceptor
api.interceptors.response.use(
  (response) => response,

  (error) => {
    // Only an existing session can expire — a failed login must stay on the page to show its error
    if (error.response?.status === 401 && decryptData()?.token) {
      console.error("❌ 401 Unauthorized - Token invalid or expired");
      localStorage.clear();
      window.location.href = ROUTES.login;
    }

    return Promise.reject(error);
  }
);

export default api;
