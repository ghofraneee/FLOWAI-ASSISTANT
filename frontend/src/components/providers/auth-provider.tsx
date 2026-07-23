"use client";

import { useEffect } from "react";

import { authService } from "@/services/api";
import { useAuthStore } from "@/store/auth-store";

/**
 * Restores session from httpOnly refresh cookie on first load.
 */
export function AuthProvider({ children }: { children: React.ReactNode }) {
  const setSession = useAuthStore((s) => s.setSession);
  const clearSession = useAuthStore((s) => s.clearSession);
  const setHydrated = useAuthStore((s) => s.setHydrated);
  const isHydrated = useAuthStore((s) => s.isHydrated);

  useEffect(() => {
    let cancelled = false;

    async function bootstrap() {
      try {
        const data = await authService.refresh();
        if (!cancelled) {
          setSession(data.user, data.access_token);
        }
      } catch {
        if (!cancelled) {
          clearSession();
        }
      } finally {
        if (!cancelled) {
          setHydrated(true);
        }
      }
    }

    if (!isHydrated) {
      void bootstrap();
    }

    return () => {
      cancelled = true;
    };
  }, [clearSession, isHydrated, setHydrated, setSession]);

  return <>{children}</>;
}
