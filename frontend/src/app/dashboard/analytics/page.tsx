import type { Metadata } from "next";

import { AnalyticsWorkspace } from "@/features/analytics";

export const metadata: Metadata = {
  title: "Data Analysis | FlowAI Assistant",
  description: "Upload CSV and Excel files for AI-powered data analytics",
};

export default function AnalyticsPage() {
  return <AnalyticsWorkspace />;
}
