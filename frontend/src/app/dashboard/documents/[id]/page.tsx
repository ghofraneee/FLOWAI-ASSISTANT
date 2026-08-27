import type { Metadata } from "next";

import { DocumentAnalysisPage } from "@/features/documents";

export const metadata: Metadata = {
  title: "Document Analysis | FlowAI Assistant",
};

type Props = {
  params: Promise<{ id: string }>;
};

export default async function DocumentDetailPage({ params }: Props) {
  const { id } = await params;
  return <DocumentAnalysisPage documentId={id} />;
}
