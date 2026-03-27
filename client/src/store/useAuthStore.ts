/**
 * Authentication store using Zustand
 */

import { create } from "zustand";
import { User } from "@/types/user";
import { authUtils } from "@/lib/auth";

interface AuthState {
  user: User | null;
  isLoading: boolean;
  isAuthenticated: boolean;

  // Actions
  setUser: (user: User) => void;
  setLoading: (loading: boolean) => void;
  logout: () => void;
  hydrate: () => void;
}

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  isLoading: false,
  isAuthenticated: false,

  setUser: (user) =>
    set({
      user,
      isAuthenticated: true,
    }),

  setLoading: (isLoading) => set({ isLoading }),

  logout: () => {
    authUtils.clearAuth();
    set({
      user: null,
      isAuthenticated: false,
    });
  },

  hydrate: () => {
    const user = authUtils.getUser();
    const isAuth = authUtils.isAuthenticated();
    set({
      user: user || null,
      isAuthenticated: isAuth,
    });
  },
}));
