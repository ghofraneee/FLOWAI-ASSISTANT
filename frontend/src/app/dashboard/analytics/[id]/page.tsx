import type { Metadata } from "next";

import { AnalyticsDashboardPage } from "@/features/analytics";

export const metadata: Metadata = {
  title: "Dataset Analysis | FlowAI Assistant",
};

type Props = {
  params: Promise<{ id: string }>;
};

export default async function AnalyticsDetailPage({ params }: Props) {
  const { id } = await params;
  return <AnalyticsDashboardPage datasetId={id} />;
}
