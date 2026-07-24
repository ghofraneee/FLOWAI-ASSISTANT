"use client";

import { useEffect, useState } from "react";

import {
  activityTimeline,
  businessInsights,
  dashboardKpis,
  usageSeries,
  type InsightItem,
  type KpiMetric,
  type TimelineItem,
  type UsagePoint,
} from "@/features/dashboard/data";

export type DashboardData = {
  kpis: KpiMetric[];
  usage: UsagePoint[];
  timeline: TimelineItem[];
  insights: InsightItem[];
};

/**
 * Simulates workspace data loading. Replace with API calls later.
 */
export function useDashboardData(delayMs = 700) {
  const [data, setData] = useState<DashboardData | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    setIsLoading(true);

    const timer = window.setTimeout(() => {
      if (!cancelled) {
        setData({
          kpis: dashboardKpis,
          usage: usageSeries,
          timeline: activityTimeline,
          insights: businessInsights,
        });
        setIsLoading(false);
      }
    }, delayMs);

    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [delayMs]);

  return { data, isLoading };
}
