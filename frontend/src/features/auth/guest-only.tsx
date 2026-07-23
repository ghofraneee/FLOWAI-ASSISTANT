"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";

import { LoadingState } from "@/components/feedback/loading-state";
import { useAuthStore } from "@/store/auth-store";

/** Redirect authenticated users away from login/register. */
export function GuestOnly({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const isHydrated = useAuthStore((s) => s.isHydrated);

  useEffect(() => {
    if (isHydrated && isAuthenticated) {
      router.replace("/dashboard");
    }
  }, [isAuthenticated, isHydrated, router]);

  if (!isHydrated) {
    return <LoadingState label="Loading…" size="sm" />;
  }

  if (isAuthenticated) {
    return <LoadingState label="Redirecting…" size="sm" />;
  }

  return <>{children}</>;
}
