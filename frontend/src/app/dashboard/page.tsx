import type { Metadata } from "next";

import { RequireAuth } from "@/features/auth/require-auth";
import { DashboardShell } from "@/features/dashboard/dashboard-shell";

export const metadata: Metadata = {
  title: "Dashboard",
  description: "Your FlowAI Assistant workspace.",
  robots: { index: false, follow: false },
};

export default function DashboardPage() {
  return (
    <RequireAuth>
      <DashboardShell />
    </RequireAuth>
  );
}
