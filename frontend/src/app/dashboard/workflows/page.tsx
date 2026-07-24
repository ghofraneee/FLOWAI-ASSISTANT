"use client";

import { Workflow } from "lucide-react";

import { SectionPlaceholder } from "@/features/dashboard/section-placeholder";

export default function WorkflowsPage() {
  return (
    <SectionPlaceholder
      icon={Workflow}
      title="No workflows yet"
      description="Automate approvals, handoffs, and follow-ups when AI finishes analysis."
    />
  );
}
