"use client";

import { RequireAuth } from "@/features/auth/require-auth";
import { AppShell } from "@/features/dashboard/app-shell";

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <RequireAuth>
      <AppShell>{children}</AppShell>
    </RequireAuth>
  );
}
