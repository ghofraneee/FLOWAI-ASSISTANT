"use client";

import { BarChart3 } from "lucide-react";

import { SectionPlaceholder } from "@/features/dashboard/section-placeholder";

export default function AnalyticsPage() {
  return (
    <SectionPlaceholder
      icon={BarChart3}
      title="Data analysis workspace"
      description="Connect spreadsheets and warehouse exports to unlock deeper business analytics."
    />
  );
}
