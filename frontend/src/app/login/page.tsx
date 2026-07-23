import { Suspense } from "react";
import type { Metadata } from "next";

import { LoadingState } from "@/components/feedback/loading-state";
import { GuestOnly } from "@/features/auth/guest-only";
import { LoginForm } from "@/features/auth/login-form";

export const metadata: Metadata = {
  title: "Sign in",
  description: "Sign in to your FlowAI Assistant account.",
  robots: { index: false, follow: false },
};

export default function LoginPage() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-[hsl(var(--surface-sunken))] px-4 py-12">
      <div className="w-full rounded-lg border border-border bg-background p-6 shadow-xs sm:p-8">
        <GuestOnly>
          <Suspense fallback={<LoadingState size="sm" label="Loading…" />}>
            <LoginForm />
          </Suspense>
        </GuestOnly>
      </div>
    </div>
  );
}
