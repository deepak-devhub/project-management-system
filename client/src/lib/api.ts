/**
 * API client configuration
 */

import axios, { AxiosInstance, AxiosError } from "axios";
import { API_BASE_URL, TOKEN_KEY } from "./constants";
import { authUtils } from "./auth";

let isRefreshing = false;
let failedQueue: any[] = [];

const processQueue = (error: any, token: string | null = null) => {
  failedQueue.forEach((prom) => {
    if (error) {
      prom.reject(error);
    } else {
      prom.resolve(token);
    }
  });

  isRefreshing = false;
  failedQueue = [];
};

const createApiClient = (): AxiosInstance => {
  const client = axios.create({
    baseURL: API_BASE_URL,
    headers: {
      "Content-Type": "application/json",
    },
  });

  // Add token to requests
  client.interceptors.request.use((config) => {
    const token = localStorage.getItem(TOKEN_KEY);
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  });

  // Handle responses and token refresh
  client.interceptors.response.use(
    (response) => response,
    async (error: AxiosError) => {
      const originalRequest = error.config as any;

      // Don't retry if it's a refresh token request itself
      if (originalRequest.url?.includes("/auth/refresh")) {
        authUtils.clearAuth();
        window.location.href = "/";
        return Promise.reject(error);
      }

      // Handle 401 - try to refresh token
      if (error.response?.status === 401 && !originalRequest._retry) {
        if (isRefreshing) {
          return new Promise((resolve, reject) => {
            failedQueue.push({ resolve, reject });
          })
            .then((token) => {
              if (originalRequest.headers) {
                originalRequest.headers.Authorization = `Bearer ${token}`;
              }
              return client(originalRequest);
            })
            .catch((err) => Promise.reject(err));
        }

        originalRequest._retry = true;
        isRefreshing = true;

        const refreshToken = localStorage.getItem("refresh_token");
        if (!refreshToken) {
          processQueue(new Error("No refresh token"), null);
          authUtils.clearAuth();
          window.location.href = "/";
          return Promise.reject(error);
        }

        try {
          // Create a simple axios instance without interceptors for refresh call
          const refreshClient = axios.create({
            baseURL: API_BASE_URL,
          });

          const response = await refreshClient.post("/auth/refresh", {
            refresh_token: refreshToken,
          });

          const newAccessToken = response.data.access_token;
          const newRefreshToken = response.data.refresh_token;

          // Update tokens in localStorage
          localStorage.setItem(TOKEN_KEY, newAccessToken);
          localStorage.setItem("refresh_token", newRefreshToken);

          // Update the original request with new token
          originalRequest.headers = originalRequest.headers || {};
          originalRequest.headers.Authorization = `Bearer ${newAccessToken}`;

          processQueue(null, newAccessToken);

          // Retry the original request with new token
          return client(originalRequest);
        } catch (err) {
          console.error("Token refresh failed:", err);
          processQueue(err, null);
          authUtils.clearAuth();
          // Redirect to login immediately on refresh failure
          if (typeof window !== "undefined") {
            window.location.href = "/";
          }
          return Promise.reject(err);
        }
      }

      // Other 401s - just redirect to login
      if (error.response?.status === 401) {
        authUtils.clearAuth();
        window.location.href = "/";
      }

      return Promise.reject(error);
    }
  );

  return client;
};

export const api = createApiClient();

export class ApiError extends Error {
  constructor(
    public statusCode: number,
    message: string,
    public data?: any
  ) {
    super(message);
    this.name = "ApiError";
  }
}

export const handleApiError = (error: unknown): ApiError => {
  if (axios.isAxiosError(error)) {
    const message = error.response?.data?.message || error.message;
    const statusCode = error.response?.status || 500;
    return new ApiError(statusCode, message, error.response?.data);
  }
  return new ApiError(500, "An unexpected error occurred");
};
