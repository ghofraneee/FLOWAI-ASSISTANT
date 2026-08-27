import type { Metadata } from "next";

import { DocumentsWorkspace } from "@/features/documents";

export const metadata: Metadata = {
  title: "Documents | FlowAI Assistant",
  description: "Upload and analyze business documents with AI",
};

export default function DocumentsPage() {
  return <DocumentsWorkspace />;
}
