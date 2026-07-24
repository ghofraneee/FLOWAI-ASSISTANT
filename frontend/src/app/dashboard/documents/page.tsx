"use client";

import { FolderOpen } from "lucide-react";

import { SectionPlaceholder } from "@/features/dashboard/section-placeholder";

export default function DocumentsPage() {
  return (
    <SectionPlaceholder
      icon={FolderOpen}
      title="No documents yet"
      description="Upload PDFs, contracts, and invoices to start AI document analysis."
    />
  );
}
