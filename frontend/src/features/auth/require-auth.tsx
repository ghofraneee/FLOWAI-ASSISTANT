"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";

import { LoadingState } from "@/components/feedback/loading-state";
import { useAuthStore } from "@/store/auth-store";

type RequireAuthProps = {
  children: React.ReactNode;
};

export function RequireAuth({ children }: RequireAuthProps) {
  const router = useRouter();
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const isHydrated = useAuthStore((s) => s.isHydrated);

  useEffect(() => {
    if (isHydrated && !isAuthenticated) {
      const next = encodeURIComponent(
        window.location.pathname + window.location.search
      );
      router.replace(`/login?next=${next}`);
    }
  }, [isAuthenticated, isHydrated, router]);

  if (!isHydrated) {
    return <LoadingState label="Checking session…" />;
  }

  if (!isAuthenticated) {
    return <LoadingState label="Redirecting to sign in…" />;
  }

  return <>{children}</>;
}
