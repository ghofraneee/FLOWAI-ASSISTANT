"use client";

import { BarChart3 } from "lucide-react";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";

import { EmptyState } from "@/components/feedback/empty-state";
import { ErrorBanner } from "@/components/feedback/error-state";
import {
  DatasetHistory,
  DatasetUpload,
} from "@/features/analytics/dataset-upload";
import { ApiClientError, analyticsService } from "@/services";
import type { DatasetSummary } from "@/types/analytics";

export function AnalyticsWorkspace() {
  const router = useRouter();
  const [datasets, setDatasets] = useState<DatasetSummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const items = await analyticsService.list();
      setDatasets(items);
    } catch (err) {
      setError(toErrorMessage(err, "Failed to load datasets"));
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
      const detail = await analyticsService.upload(file);
      setDatasets((prev) => [
        {
          id: detail.id,
          original_filename: detail.original_filename,
          file_type: detail.file_type,
          size_bytes: detail.size_bytes,
          status: detail.status,
          row_count: detail.row_count,
          column_count: detail.column_count,
          quality_score: detail.quality_score,
          created_at: detail.created_at,
          updated_at: detail.updated_at,
        },
        ...prev.filter((d) => d.id !== detail.id),
      ]);
      router.push(`/dashboard/analytics/${detail.id}`);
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
      await analyticsService.delete(id);
      setDatasets((prev) => prev.filter((d) => d.id !== id));
    } catch (err) {
      setError(toErrorMessage(err, "Failed to delete dataset"));
    } finally {
      setDeletingId(null);
    }
  }

  return (
    <div className="mx-auto max-w-3xl space-y-8">
      <div>
        <h1 className="text-heading font-semibold text-foreground">
          Data Analysis
        </h1>
        <p className="mt-1 text-body-sm text-muted-foreground">
          Upload CSV or Excel files for quality scoring, charts, and AI
          recommendations.
        </p>
      </div>

      {error ? <ErrorBanner message={error} onDismiss={() => setError(null)} /> : null}

      <DatasetUpload uploading={uploading} onUpload={(f) => void handleUpload(f)} />

      <div>
        <h2 className="mb-4 text-heading-sm font-semibold text-foreground">
          Dataset history
        </h2>
        {!loading && datasets.length === 0 ? (
          <EmptyState
            icon={BarChart3}
            title="No datasets yet"
            description="Upload a spreadsheet to see quality metrics and insights."
          />
        ) : (
          <DatasetHistory
            datasets={datasets}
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
