/**
 * Authentication service
 */

import { api, handleApiError } from "@/lib/api";
import { API_ENDPOINTS } from "@/lib/constants";
import { LoginRequest, RegisterRequest, AuthResponse, User } from "@/types/user";

export const authService = {
  /**
   * Login user
   */
  login: async (request: LoginRequest): Promise<{ token: AuthResponse; user: User }> => {
    try {
      const { data } = await api.post<AuthResponse>(API_ENDPOINTS.AUTH.LOGIN, request);
      // Get user data after login
      const userRes = await api.get<User>(API_ENDPOINTS.USERS.ME, {
        headers: { Authorization: `Bearer ${data.access_token}` },
      });
      return { token: data, user: userRes.data };
    } catch (error) {
      throw handleApiError(error);
    }
  },

  /**
   * Register user
   */
  register: async (request: RegisterRequest): Promise<{ token: AuthResponse; user: User }> => {
    try {
      const { data } = await api.post<AuthResponse>(API_ENDPOINTS.AUTH.REGISTER, request);
      // Get user data after registration
      const userRes = await api.get<User>(API_ENDPOINTS.USERS.ME, {
        headers: { Authorization: `Bearer ${data.access_token}` },
      });
      return { token: data, user: userRes.data };
    } catch (error) {
      throw handleApiError(error);
    }
  },
};
