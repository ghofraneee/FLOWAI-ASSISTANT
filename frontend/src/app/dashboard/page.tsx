import type { Metadata } from "next";

import { OverviewPage } from "@/features/dashboard/overview-page";

export const metadata: Metadata = {
  title: "Dashboard",
  description: "FlowAI Assistant workspace overview.",
  robots: { index: false, follow: false },
};

export default function DashboardHomePage() {
  return <OverviewPage />;
}
