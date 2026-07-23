import type { Metadata } from "next";

import { GuestOnly } from "@/features/auth/guest-only";
import { RegisterForm } from "@/features/auth/register-form";

export const metadata: Metadata = {
  title: "Create account",
  description: "Create a FlowAI Assistant account and start automating workflows.",
  robots: { index: false, follow: false },
};

export default function RegisterPage() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-[hsl(var(--surface-sunken))] px-4 py-12">
      <div className="w-full rounded-lg border border-border bg-background p-6 shadow-xs sm:p-8">
        <GuestOnly>
          <RegisterForm />
        </GuestOnly>
      </div>
    </div>
  );
}
