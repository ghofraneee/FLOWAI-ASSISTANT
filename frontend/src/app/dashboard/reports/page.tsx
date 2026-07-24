"use client";

import { FileText } from "lucide-react";

import { SectionPlaceholder } from "@/features/dashboard/section-placeholder";

export default function ReportsPage() {
  return (
    <SectionPlaceholder
      icon={FileText}
      title="No reports generated"
      description="Create executive summaries and board packs from analyzed documents and data."
    />
  );
}
