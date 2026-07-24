"use client";

import { motion } from "framer-motion";

import { ActivityTimeline } from "@/features/dashboard/activity-timeline";
import { InsightsPanel } from "@/features/dashboard/insights-panel";
import { KpiCards } from "@/features/dashboard/kpi-cards";
import { UsageChart } from "@/features/dashboard/usage-chart";
import { useDashboardData } from "@/features/dashboard/use-dashboard-data";
import { fadeUp } from "@/design-system/motion";

export function OverviewPage() {
  const { data, isLoading } = useDashboardData();

  return (
    <motion.div className="space-y-6" {...fadeUp}>
      <KpiCards metrics={data?.kpis ?? []} loading={isLoading} />

      <div className="grid gap-4 xl:grid-cols-[1.4fr_1fr]">
        <UsageChart data={data?.usage ?? []} loading={isLoading} />
        <ActivityTimeline items={data?.timeline ?? []} loading={isLoading} />
      </div>

      <InsightsPanel items={data?.insights ?? []} loading={isLoading} />
    </motion.div>
  );
}
