export type DatasetStatus = "processing" | "ready" | "failed";

export type DatasetSummary = {
  id: string;
  original_filename: string;
  file_type: string;
  size_bytes: number;
  status: DatasetStatus | string;
  row_count: number | null;
  column_count: number | null;
  quality_score: number | null;
  created_at: string;
  updated_at: string;
};

export type ColumnStat = {
  name: string;
  dtype: string;
  null_count: number;
  null_pct: number;
  unique_count: number;
  mean?: number | null;
  median?: number | null;
  std?: number | null;
  min?: number | null;
  max?: number | null;
  top_values?: { value: string; count: number }[];
};

export type ChartData = {
  missing_by_column: { name: string; missing: number; pct: number }[];
  numeric_means: { name: string; value: number }[];
  dtype_breakdown: { name: string; value: number }[];
  quality_breakdown: { name: string; value: number }[];
};

export type DatasetProfile = {
  row_count: number;
  column_count: number;
  missing_cells: number;
  missing_pct: number;
  duplicate_rows: number;
  duplicate_pct: number;
  quality_score: number;
  dtype_counts?: Record<string, number>;
};

export type DatasetAnalysis = {
  quality_score: number;
  profile: DatasetProfile;
  columns: ColumnStat[];
  charts: ChartData;
  preview_rows: Record<string, unknown>[];
  insights: string[];
  recommendations: string[];
  model?: string | null;
  prompt_tokens: number;
  completion_tokens: number;
  total_tokens: number;
  created_at: string;
};

export type DatasetDetail = {
  id: string;
  original_filename: string;
  file_type: string;
  mime_type: string;
  size_bytes: number;
  status: DatasetStatus | string;
  error_message: string | null;
  row_count: number | null;
  column_count: number | null;
  quality_score: number | null;
  created_at: string;
  updated_at: string;
  analysis: DatasetAnalysis | null;
};
