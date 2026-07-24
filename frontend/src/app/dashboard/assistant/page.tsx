"use client";

import { Bot } from "lucide-react";

import { SectionPlaceholder } from "@/features/dashboard/section-placeholder";

export default function AssistantPage() {
  return (
    <SectionPlaceholder
      icon={Bot}
      title="AI Assistant is almost ready"
      description="Chat with FlowAI about documents, data, and workflows. Conversations and tool calls will live here."
    />
  );
}
