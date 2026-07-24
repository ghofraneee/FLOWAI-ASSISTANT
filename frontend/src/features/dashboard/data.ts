import type { LucideIcon } from "lucide-react";
import {
  BarChart3,
  Bot,
  FileText,
  FolderOpen,
  LayoutDashboard,
  Settings,
  Workflow,
} from "lucide-react";

export type NavItem = {
  href: string;
  label: string;
  icon: LucideIcon;
};

export const dashboardNav: NavItem[] = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/dashboard/assistant", label: "AI Assistant", icon: Bot },
  { href: "/dashboard/documents", label: "Documents", icon: FolderOpen },
  { href: "/dashboard/analytics", label: "Data Analysis", icon: BarChart3 },
  { href: "/dashboard/reports", label: "Reports", icon: FileText },
  { href: "/dashboard/workflows", label: "Workflows", icon: Workflow },
  { href: "/dashboard/settings", label: "Settings", icon: Settings },
];

export type KpiMetric = {
  id: string;
  label: string;
  value: string;
  delta: string;
  trend: "up" | "down" | "flat";
  hint: string;
};

export type UsagePoint = {
  label: string;
  documents: number;
  assistant: number;
  reports: number;
};

export type TimelineItem = {
  id: string;
  title: string;
  detail: string;
  time: string;
  type: "document" | "report" | "workflow" | "assistant";
};

export type InsightItem = {
  id: string;
  title: string;
  body: string;
  impact: "high" | "medium" | "low";
};

export const dashboardKpis: KpiMetric[] = [
  {
    id: "docs",
    label: "Documents analyzed",
    value: "1,284",
    delta: "+12.4%",
    trend: "up",
    hint: "vs last 30 days",
  },
  {
    id: "tasks",
    label: "AI tasks completed",
    value: "3,902",
    delta: "+8.1%",
    trend: "up",
    hint: "vs last 30 days",
  },
  {
    id: "reports",
    label: "Reports generated",
    value: "186",
    delta: "+4.2%",
    trend: "up",
    hint: "vs last 30 days",
  },
  {
    id: "time",
    label: "Time saved",
    value: "248h",
    delta: "+16.0%",
    trend: "up",
    hint: "estimated ops hours",
  },
];

export const usageSeries: UsagePoint[] = [
  { label: "Mon", documents: 42, assistant: 28, reports: 8 },
  { label: "Tue", documents: 58, assistant: 36, reports: 11 },
  { label: "Wed", documents: 51, assistant: 44, reports: 9 },
  { label: "Thu", documents: 73, assistant: 39, reports: 14 },
  { label: "Fri", documents: 67, assistant: 52, reports: 16 },
  { label: "Sat", documents: 34, assistant: 22, reports: 6 },
  { label: "Sun", documents: 29, assistant: 18, reports: 5 },
];

export const activityTimeline: TimelineItem[] = [
  {
    id: "1",
    title: "Invoice pack analyzed",
    detail: "48 pages · 3 anomalies flagged",
    time: "12 min ago",
    type: "document",
  },
  {
    id: "2",
    title: "Weekly ops report generated",
    detail: "Shared with Finance workspace",
    time: "1h ago",
    type: "report",
  },
  {
    id: "3",
    title: "Approval workflow completed",
    detail: "Vendor onboarding · 4 steps",
    time: "3h ago",
    type: "workflow",
  },
  {
    id: "4",
    title: "Assistant answered data query",
    detail: "Q2 churn drivers by segment",
    time: "5h ago",
    type: "assistant",
  },
  {
    id: "5",
    title: "Contract risk scan finished",
    detail: "MSA-2041 · medium risk",
    time: "Yesterday",
    type: "document",
  },
];

export const businessInsights: InsightItem[] = [
  {
    id: "i1",
    title: "Document backlog is clearing",
    body: "Average analysis latency dropped 18% this week. Keep the overnight batch window to sustain throughput.",
    impact: "high",
  },
  {
    id: "i2",
    title: "Report demand peaking Fridays",
    body: "Executive packs spike before standup. Prefetch Friday templates Thursday evening.",
    impact: "medium",
  },
  {
    id: "i3",
    title: "Workflow adoption opportunity",
    body: "Only 36% of analyzed documents trigger automations. Enable invoice → AP handoff for faster ROI.",
    impact: "high",
  },
];
