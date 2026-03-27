/**
 * Authentication utilities
 */

import { TOKEN_KEY, USER_KEY } from "./constants";
import { User, AuthResponse } from "@/types/user";

export const authUtils = {
  /**
   * Store token and user data
   */
  setAuthData: (response: AuthResponse, user: User) => {
    localStorage.setItem(TOKEN_KEY, response.access_token);
    localStorage.setItem("refresh_token", response.refresh_token);
    localStorage.setItem(USER_KEY, JSON.stringify(user));
    // Store user role in cookie for middleware
    document.cookie = `userRole=${user.role}; path=/; max-age=86400`;
  },

  /**
   * Get stored token
   */
  getToken: (): string | null => {
    if (typeof window !== "undefined") {
      return localStorage.getItem(TOKEN_KEY);
    }
    return null;
  },

  /**
   * Get stored user
   */
  getUser: (): User | null => {
    if (typeof window !== "undefined") {
      const user = localStorage.getItem(USER_KEY);
      return user ? JSON.parse(user) : null;
    }
    return null;
  },

  /**
   * Clear auth data
   */
  clearAuth: () => {
    if (typeof window !== "undefined") {
      localStorage.removeItem(TOKEN_KEY);
      localStorage.removeItem("refresh_token");
      localStorage.removeItem(USER_KEY);
      // Clear role from cookie
      document.cookie = "userRole=; path=/; max-age=0";
    }
  },

  /**
   * Get refresh token
   */
  getRefreshToken: (): string | null => {
    if (typeof window !== "undefined") {
      return localStorage.getItem("refresh_token");
    }
    return null;
  },

  /**
   * Check if user is authenticated
   */
  isAuthenticated: (): boolean => {
    return !!authUtils.getToken();
  },
};
