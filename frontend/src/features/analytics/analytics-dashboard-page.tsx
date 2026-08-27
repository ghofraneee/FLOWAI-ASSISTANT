"use client";

import {
  AlertTriangle,
  ArrowLeft,
  CheckCircle2,
  Columns3,
  Copy,
  Lightbulb,
  Rows3,
  Sparkles,
} from "lucide-react";
import Link from "next/link";
import { useCallback, useEffect, useState } from "react";

import { ErrorBanner } from "@/components/feedback/error-state";
import { LoadingState } from "@/components/feedback/loading-state";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { AnalyticsCharts } from "@/features/analytics/analytics-charts";
import { ApiClientError, analyticsService } from "@/services";
import type { ColumnStat, DatasetDetail } from "@/types/analytics";
import { cn } from "@/utils/cn";

type Props = {
  datasetId: string;
};

export function AnalyticsDashboardPage({ datasetId }: Props) {
  const [dataset, setDataset] = useState<DatasetDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const detail = await analyticsService.get(datasetId);
      setDataset(detail);
    } catch (err) {
      setError(toErrorMessage(err, "Failed to load analysis"));
    } finally {
      setLoading(false);
    }
  }, [datasetId]);

  useEffect(() => {
    void load();
  }, [load]);

  if (loading) {
    return <LoadingState label="Loading analytics…" className="py-16" />;
  }

  if (!dataset) {
    return (
      <div className="py-16 text-center">
        <p className="text-muted-foreground">{error ?? "Dataset not found"}</p>
        <Button asChild variant="link" className="mt-4">
          <Link href="/dashboard/analytics">Back to analytics</Link>
        </Button>
      </div>
    );
  }

  const analysis = dataset.analysis;
  const profile = analysis?.profile;

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <div className="flex flex-wrap items-center gap-3">
        <Button asChild variant="ghost" size="sm">
          <Link href="/dashboard/analytics">
            <ArrowLeft className="mr-1.5 h-4 w-4" />
            Analytics
          </Link>
        </Button>
        <div className="min-w-0 flex-1">
          <h1 className="truncate text-heading font-semibold text-foreground">
            {dataset.original_filename}
          </h1>
          <p className="text-body-sm text-muted-foreground">
            {dataset.file_type.toUpperCase()} ·{" "}
            {new Date(dataset.created_at).toLocaleString()}
          </p>
        </div>
      </div>

      {error ? <ErrorBanner message={error} onDismiss={() => setError(null)} /> : null}

      {dataset.status === "failed" ? (
        <ErrorBanner
          message={dataset.error_message ?? "Analysis failed for this dataset."}
        />
      ) : null}

      {!analysis ? (
        <LoadingState label="Still processing…" className="py-12" />
      ) : (
        <>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <StatCard
              icon={Rows3}
              label="Rows"
              value={(profile?.row_count ?? dataset.row_count ?? 0).toLocaleString()}
            />
            <StatCard
              icon={Columns3}
              label="Columns"
              value={String(profile?.column_count ?? dataset.column_count ?? 0)}
            />
            <StatCard
              icon={AlertTriangle}
              label="Missing cells"
              value={`${profile?.missing_cells?.toLocaleString() ?? 0} (${profile?.missing_pct ?? 0}%)`}
            />
            <StatCard
              icon={CheckCircle2}
              label="Quality score"
              value={String(analysis.quality_score)}
              accent={qualityTone(analysis.quality_score)}
            />
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            <InsightCard
              title="Insights"
              icon={Sparkles}
              items={analysis.insights}
              empty="No insights generated."
            />
            <InsightCard
              title="Business recommendations"
              icon={Lightbulb}
              items={analysis.recommendations}
              empty="No recommendations yet."
            />
          </div>

          <AnalyticsCharts charts={analysis.charts} />

          <Card>
            <CardHeader className="flex flex-row items-center justify-between gap-2 pb-2">
              <CardTitle className="text-heading-sm">Column statistics</CardTitle>
              <CopyJsonButton data={analysis.columns} />
            </CardHeader>
            <CardContent className="overflow-x-auto">
              <ColumnStatsTable columns={analysis.columns} />
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-heading-sm">Data preview</CardTitle>
            </CardHeader>
            <CardContent className="overflow-x-auto">
              <PreviewTable rows={analysis.preview_rows} />
            </CardContent>
          </Card>

          {analysis.model ? (
            <p className="text-caption text-muted-foreground">
              AI model: {analysis.model} · {analysis.total_tokens} tokens ·{" "}
              {profile?.duplicate_rows ?? 0} duplicate rows (
              {profile?.duplicate_pct ?? 0}%)
            </p>
          ) : null}
        </>
      )}
    </div>
  );
}

function StatCard({
  icon: Icon,
  label,
  value,
  accent,
}: {
  icon: React.ComponentType<{ className?: string }>;
  label: string;
  value: string;
  accent?: string;
}) {
  return (
    <Card>
      <CardContent className="flex items-start gap-3 p-5">
        <div className="flex h-9 w-9 items-center justify-center rounded-md bg-primary/10 text-primary">
          <Icon className="h-4 w-4" />
        </div>
        <div>
          <p className="text-caption text-muted-foreground">{label}</p>
          <p className={cn("mt-1 text-heading-sm font-semibold", accent)}>{value}</p>
        </div>
      </CardContent>
    </Card>
  );
}

function InsightCard({
  title,
  icon: Icon,
  items,
  empty,
}: {
  title: string;
  icon: React.ComponentType<{ className?: string }>;
  items: string[];
  empty: string;
}) {
  return (
    <Card>
      <CardHeader className="pb-2">
        <div className="flex items-center gap-2">
          <Icon className="h-4 w-4 text-primary" />
          <CardTitle className="text-heading-sm">{title}</CardTitle>
        </div>
      </CardHeader>
      <CardContent>
        {items.length === 0 ? (
          <p className="text-body-sm text-muted-foreground">{empty}</p>
        ) : (
          <ul className="space-y-2">
            {items.map((item, i) => (
              <li
                key={i}
                className="flex gap-2 text-body-sm leading-relaxed text-foreground"
              >
                <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-primary" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        )}
      </CardContent>
    </Card>
  );
}

function ColumnStatsTable({ columns }: { columns: ColumnStat[] }) {
  return (
    <table className="w-full min-w-[640px] border-collapse text-left text-body-sm">
      <thead>
        <tr className="border-b border-border text-caption text-muted-foreground">
          <th className="px-2 py-2 font-medium">Column</th>
          <th className="px-2 py-2 font-medium">Type</th>
          <th className="px-2 py-2 font-medium">Nulls</th>
          <th className="px-2 py-2 font-medium">Unique</th>
          <th className="px-2 py-2 font-medium">Mean</th>
          <th className="px-2 py-2 font-medium">Min / Max</th>
        </tr>
      </thead>
      <tbody>
        {columns.map((col) => (
          <tr key={col.name} className="border-b border-border/70">
            <td className="px-2 py-2 font-medium text-foreground">{col.name}</td>
            <td className="px-2 py-2 text-muted-foreground">{col.dtype}</td>
            <td className="px-2 py-2">
              {col.null_count} ({col.null_pct}%)
            </td>
            <td className="px-2 py-2">{col.unique_count}</td>
            <td className="px-2 py-2">
              {col.mean != null ? col.mean : "—"}
            </td>
            <td className="px-2 py-2">
              {col.min != null && col.max != null
                ? `${col.min} / ${col.max}`
                : "—"}
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

function PreviewTable({ rows }: { rows: Record<string, unknown>[] }) {
  if (rows.length === 0) {
    return <p className="text-body-sm text-muted-foreground">No preview rows.</p>;
  }
  const keys = Object.keys(rows[0] ?? {});
  return (
    <table className="w-full min-w-[640px] border-collapse text-left text-body-sm">
      <thead>
        <tr className="border-b border-border text-caption text-muted-foreground">
          {keys.map((k) => (
            <th key={k} className="px-2 py-2 font-medium">
              {k}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {rows.map((row, i) => (
          <tr key={i} className="border-b border-border/70">
            {keys.map((k) => (
              <td key={k} className="max-w-[12rem] truncate px-2 py-2 text-foreground">
                {formatCell(row[k])}
              </td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  );
}

function CopyJsonButton({ data }: { data: unknown }) {
  const [copied, setCopied] = useState(false);
  return (
    <Button
      type="button"
      variant="ghost"
      size="sm"
      onClick={async () => {
        await navigator.clipboard.writeText(JSON.stringify(data, null, 2));
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
      }}
    >
      <Copy className="mr-1.5 h-3.5 w-3.5" />
      {copied ? "Copied" : "Copy"}
    </Button>
  );
}

function formatCell(value: unknown): string {
  if (value == null) return "—";
  if (typeof value === "object") return JSON.stringify(value);
  return String(value);
}

function qualityTone(score: number): string {
  if (score >= 80) return "text-emerald-600 dark:text-emerald-400";
  if (score >= 60) return "text-amber-600 dark:text-amber-400";
  return "text-destructive";
}

function toErrorMessage(err: unknown, fallback: string): string {
  if (err instanceof ApiClientError) return err.message;
  if (err instanceof Error) return err.message;
  return fallback;
}
