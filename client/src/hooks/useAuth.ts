/**
 * Authentication hook
 */

import { useCallback } from "react";
import { useRouter } from "next/navigation";
import { useAuthStore } from "@/store/useAuthStore";
import { authService } from "@/services/auth.service";
import { authUtils } from "@/lib/auth";
import { LoginRequest, RegisterRequest } from "@/types/user";
import { ADMIN_ROUTES, DEVELOPER_ROUTES } from "@/lib/constants";

export const useAuth = () => {
  const router = useRouter();
  const { user, isLoading, isAuthenticated, setUser, setLoading, logout } = useAuthStore();

  const login = useCallback(
    async (credentials: LoginRequest) => {
      setLoading(true);
      try {
        const { token, user: userData } = await authService.login(credentials);
        authUtils.setAuthData(token, userData);
        setUser(userData);
        const route = userData.role === 'admin' ? ADMIN_ROUTES.HOME : DEVELOPER_ROUTES.HOME;
        router.push(route);
        return userData;
      } finally {
        setLoading(false);
      }
    },
    [setUser, setLoading, router]
  );

  const register = useCallback(
    async (data: RegisterRequest) => {
      setLoading(true);
      try {
        const { token, user: userData } = await authService.register(data);
        authUtils.setAuthData(token, userData);
        setUser(userData);
        const route = userData.role === 'admin' ? ADMIN_ROUTES.HOME : DEVELOPER_ROUTES.HOME;
        router.push(route);
        return userData;
      } finally {
        setLoading(false);
      }
    },
    [setUser, setLoading, router]
  );

  const handleLogout = useCallback(() => {
    logout();
    router.push("/");
  }, [logout, router]);

  return {
    user,
    isLoading,
    isAuthenticated,
    login,
    register,
    logout: handleLogout,
  };
};
