"use client";

import { FolderOpen } from "lucide-react";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";

import { EmptyState } from "@/components/feedback/empty-state";
import { ErrorBanner } from "@/components/feedback/error-state";
import { DocumentHistory, DocumentUpload } from "@/features/documents/document-upload";
import { ApiClientError, documentsService } from "@/services";
import type { DocumentSummary } from "@/types/documents";

export function DocumentsWorkspace() {
  const router = useRouter();
  const [documents, setDocuments] = useState<DocumentSummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const items = await documentsService.list();
      setDocuments(items);
    } catch (err) {
      setError(toErrorMessage(err, "Failed to load documents"));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  async function handleUpload(file: File) {
    setUploading(true);
    setError(null);
    try {
      const detail = await documentsService.upload(file);
      setDocuments((prev) => [
        {
          id: detail.id,
          original_filename: detail.original_filename,
          file_type: detail.file_type,
          size_bytes: detail.size_bytes,
          status: detail.status,
          created_at: detail.created_at,
          updated_at: detail.updated_at,
          has_analysis: detail.analysis !== null,
          preview: detail.extracted_text
            ? detail.extracted_text.slice(0, 120)
            : null,
        },
        ...prev.filter((d) => d.id !== detail.id),
      ]);
      router.push(`/dashboard/documents/${detail.id}`);
    } catch (err) {
      setError(toErrorMessage(err, "Upload failed"));
    } finally {
      setUploading(false);
    }
  }

  async function handleDelete(id: string) {
    setDeletingId(id);
    setError(null);
    try {
      await documentsService.delete(id);
      setDocuments((prev) => prev.filter((d) => d.id !== id));
    } catch (err) {
      setError(toErrorMessage(err, "Failed to delete document"));
    } finally {
      setDeletingId(null);
    }
  }

  return (
    <div className="mx-auto max-w-3xl space-y-8">
      <div>
        <h1 className="text-heading font-semibold text-foreground">Documents</h1>
        <p className="mt-1 text-body-sm text-muted-foreground">
          Upload PDF, DOCX, or TXT files for AI summary and Q&A.
        </p>
      </div>

      {error ? <ErrorBanner message={error} onDismiss={() => setError(null)} /> : null}

      <DocumentUpload uploading={uploading} onUpload={(f) => void handleUpload(f)} />

      <div>
        <h2 className="mb-4 text-heading-sm font-semibold text-foreground">
          Document history
        </h2>
        {!loading && documents.length === 0 ? (
          <EmptyState
            icon={FolderOpen}
            title="No documents yet"
            description="Upload your first document to see AI analysis here."
          />
        ) : (
          <DocumentHistory
            documents={documents}
            loading={loading}
            onDelete={(id) => void handleDelete(id)}
            deletingId={deletingId}
          />
        )}
      </div>
    </div>
  );
}

function toErrorMessage(err: unknown, fallback: string): string {
  if (err instanceof ApiClientError) return err.message;
  if (err instanceof Error) return err.message;
  return fallback;
}
