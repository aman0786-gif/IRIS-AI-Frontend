
import axios, {
  type InternalAxiosRequestConfig,
} from "axios";

const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL ||
  "https://iris-ai-api.runasp.net/api";

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    "Content-Type": "application/json",
  },
});

interface AuthResponse {
  token: string;
  refreshToken: string;
}

interface RetryRequest extends InternalAxiosRequestConfig {
  _retry?: boolean;
}

// Prevent multiple refresh requests at the same time.
let refreshPromise: Promise<string> | null = null;

// Attach current access token to every request.
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("iris_token");

    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }

    return config;
  },
  (error: unknown) => Promise.reject(error)
);

// Automatically refresh expired access tokens.
api.interceptors.response.use(
  (response) => response,
  async (error: unknown) => {
    if (!axios.isAxiosError(error)) {
      return Promise.reject(error);
    }

    const originalRequest = error.config as RetryRequest | undefined;

    if (
      error.response?.status !== 401 ||
      !originalRequest ||
      originalRequest._retry ||
      originalRequest.url?.toLowerCase().includes("/auth/")
    ) {
      return Promise.reject(error);
    }

    const refreshToken = localStorage.getItem("iris_refreshToken");

    if (!refreshToken) {
      clearAuthData();
      redirectToLogin();
      return Promise.reject(error);
    }

    originalRequest._retry = true;

    try {
      if (!refreshPromise) {
        refreshPromise = axios
          .post<AuthResponse>(
            `${API_BASE_URL}/Auth/refresh`,
            { refreshToken },
            {
              headers: {
                "Content-Type": "application/json",
              },
            }
          )
          .then((response) => {
            const newToken = response.data.token;
            const newRefreshToken = response.data.refreshToken;

            if (!newToken || !newRefreshToken) {
              throw new Error("Invalid refresh response.");
            }

            localStorage.setItem("iris_token", newToken);
            localStorage.setItem(
              "iris_refreshToken",
              newRefreshToken
            );

            return newToken;
          })
          .finally(() => {
            refreshPromise = null;
          });
      }

      const newToken = await refreshPromise;

      originalRequest.headers.Authorization = `Bearer ${newToken}`;

      return api(originalRequest);
    } catch (refreshError) {
      clearAuthData();
      redirectToLogin();

      return Promise.reject(refreshError);
    }
  }
);

function clearAuthData() {
  localStorage.removeItem("iris_token");
  localStorage.removeItem("iris_refreshToken");
  localStorage.removeItem("iris_userId");
  localStorage.removeItem("iris_name");
  localStorage.removeItem("iris_email");
}

function redirectToLogin() {
  if (window.location.pathname !== "/login") {
    window.location.assign("/login");
  }
}

export default api;
