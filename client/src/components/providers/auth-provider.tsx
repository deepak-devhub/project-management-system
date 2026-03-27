/**
 * Auth provider - hydrates auth state on app load
 */

"use client";

import { useEffect } from "react";
import { useAuthStore } from "@/store/useAuthStore";

export function AuthProvider({ children }: { children: React.ReactNode }) {
  useEffect(() => {
    // Hydrate auth store from localStorage on mount
    const hydrate = useAuthStore((state) => state.hydrate);
    hydrate();
  }, []);

  return <>{children}</>;
}
