import type { Metadata } from "next";

import { AssistantWorkspace } from "@/features/assistant/assistant-workspace";

export const metadata: Metadata = {
  title: "AI Assistant",
  description: "Chat with FlowAI about documents, data, and workflows.",
  robots: { index: false, follow: false },
};

export default function AssistantPage() {
  return <AssistantWorkspace />;
}
