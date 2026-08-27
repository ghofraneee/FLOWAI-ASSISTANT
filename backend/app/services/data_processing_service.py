"""Validate and profile CSV / Excel uploads with pandas."""

from __future__ import annotations

import io
from dataclasses import dataclass
from pathlib import Path

import pandas as pd

from app.core.config import get_settings
from app.core.exceptions import ValidationError
from app.core.logging import get_logger

logger = get_logger(__name__)
settings = get_settings()

ALLOWED_EXTENSIONS = frozenset({"csv", "xlsx", "xls"})
ALLOWED_MIME_TYPES = frozenset(
    {
        "text/csv",
        "application/csv",
        "application/vnd.ms-excel",
        "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
        "application/octet-stream",
    }
)


@dataclass(frozen=True)
class ValidatedDataUpload:
    original_filename: str
    file_type: str
    mime_type: str
    size_bytes: int
    data: bytes


@dataclass
class DataProfileResult:
    row_count: int
    column_count: int
    missing_cells: int
    missing_pct: float
    duplicate_rows: int
    duplicate_pct: float
    quality_score: float
    columns: list[dict]
    chart_data: dict
    preview_rows: list[dict]
    profile_summary: dict


class DataProcessingService:
    """Load tabular files and compute quality / stats profiles."""

    def __init__(self) -> None:
        self._max_bytes = settings.ANALYTICS_MAX_SIZE_MB * 1024 * 1024
        self._max_rows = settings.ANALYTICS_MAX_ROWS
        self._preview_rows = settings.ANALYTICS_PREVIEW_ROWS

    def validate_upload(
        self,
        *,
        filename: str,
        content_type: str | None,
        data: bytes,
    ) -> ValidatedDataUpload:
        if not data:
            raise ValidationError("File is empty", code="empty_file")

        size = len(data)
        if size > self._max_bytes:
            raise ValidationError(
                f"File exceeds {settings.ANALYTICS_MAX_SIZE_MB} MB limit",
                code="file_too_large",
            )

        safe_name = Path(filename or "dataset").name
        ext = safe_name.rsplit(".", 1)[-1].lower() if "." in safe_name else ""
        if ext not in ALLOWED_EXTENSIONS:
            raise ValidationError(
                "Unsupported file type. Allowed: CSV, XLSX, XLS",
                code="unsupported_file_type",
            )

        mime = (content_type or "application/octet-stream").split(";")[0].strip().lower()
        if mime not in ALLOWED_MIME_TYPES:
            raise ValidationError(
                "Unsupported MIME type",
                code="unsupported_mime_type",
            )

        return ValidatedDataUpload(
            original_filename=safe_name,
            file_type=ext,
            mime_type=mime,
            size_bytes=size,
            data=data,
        )

    def load_dataframe(self, *, file_type: str, data: bytes) -> pd.DataFrame:
        try:
            buffer = io.BytesIO(data)
            if file_type == "csv":
                df = pd.read_csv(buffer)
            elif file_type in {"xlsx", "xls"}:
                df = pd.read_excel(buffer)
            else:
                raise ValidationError(
                    "Unsupported file type",
                    code="unsupported_file_type",
                )
        except ValidationError:
            raise
        except Exception as exc:  # noqa: BLE001
            logger.exception("dataframe_load_failed", exc_info=exc)
            raise ValidationError(
                "Could not parse this spreadsheet",
                code="parse_failed",
            ) from exc

        if df.empty:
            raise ValidationError("Spreadsheet has no rows", code="empty_dataset")

        if len(df) > self._max_rows:
            raise ValidationError(
                f"Dataset exceeds {self._max_rows:,} row limit",
                code="too_many_rows",
            )

        # Normalize column names for JSON safety
        df = df.copy()
        df.columns = [str(c).strip() or f"col_{i}" for i, c in enumerate(df.columns)]
        return df

    def profile(self, df: pd.DataFrame) -> DataProfileResult:
        row_count = int(len(df))
        column_count = int(df.shape[1])
        total_cells = max(row_count * column_count, 1)

        missing_cells = int(df.isna().sum().sum())
        missing_pct = round(100.0 * missing_cells / total_cells, 2)

        duplicate_rows = int(df.duplicated().sum())
        duplicate_pct = round(100.0 * duplicate_rows / max(row_count, 1), 2)

        columns: list[dict] = []
        missing_by_column: list[dict] = []
        numeric_means: list[dict] = []
        dtype_counts: dict[str, int] = {"numeric": 0, "categorical": 0, "datetime": 0, "other": 0}

        for col in df.columns:
            series = df[col]
            null_count = int(series.isna().sum())
            null_pct = round(100.0 * null_count / max(row_count, 1), 2)
            unique_count = int(series.nunique(dropna=True))
            dtype_label = self._dtype_label(series)
            dtype_counts[dtype_label] = dtype_counts.get(dtype_label, 0) + 1

            col_stat: dict = {
                "name": str(col),
                "dtype": dtype_label,
                "null_count": null_count,
                "null_pct": null_pct,
                "unique_count": unique_count,
            }

            if pd.api.types.is_numeric_dtype(series):
                clean = series.dropna()
                if len(clean):
                    col_stat.update(
                        {
                            "mean": _safe_float(clean.mean()),
                            "median": _safe_float(clean.median()),
                            "std": _safe_float(clean.std()),
                            "min": _safe_float(clean.min()),
                            "max": _safe_float(clean.max()),
                        }
                    )
                    numeric_means.append(
                        {"name": str(col), "value": _safe_float(clean.mean()) or 0.0}
                    )
            else:
                top = series.dropna().astype(str).value_counts().head(5)
                col_stat["top_values"] = [
                    {"value": str(idx), "count": int(cnt)} for idx, cnt in top.items()
                ]

            columns.append(col_stat)
            missing_by_column.append(
                {"name": str(col), "missing": null_count, "pct": null_pct}
            )

        quality_score = self._quality_score(
            missing_pct=missing_pct,
            duplicate_pct=duplicate_pct,
            column_count=column_count,
            row_count=row_count,
        )

        # Limit chart series size for UI
        missing_chart = sorted(missing_by_column, key=lambda x: x["missing"], reverse=True)[
            :12
        ]
        means_chart = numeric_means[:12]

        chart_data = {
            "missing_by_column": missing_chart,
            "numeric_means": means_chart,
            "dtype_breakdown": [
                {"name": k, "value": v} for k, v in dtype_counts.items() if v > 0
            ],
            "quality_breakdown": [
                {"name": "Completeness", "value": max(0, round(100 - missing_pct, 1))},
                {"name": "Uniqueness", "value": max(0, round(100 - duplicate_pct, 1))},
                {"name": "Overall", "value": quality_score},
            ],
        }

        preview_df = df.head(self._preview_rows)
        preview = preview_df.where(pd.notnull(preview_df), None)
        preview_rows = [
            {str(k): _jsonable(v) for k, v in row.items()}
            for row in preview.to_dict(orient="records")
        ]

        profile_summary = {
            "row_count": row_count,
            "column_count": column_count,
            "missing_cells": missing_cells,
            "missing_pct": missing_pct,
            "duplicate_rows": duplicate_rows,
            "duplicate_pct": duplicate_pct,
            "quality_score": quality_score,
            "dtype_counts": dtype_counts,
        }

        return DataProfileResult(
            row_count=row_count,
            column_count=column_count,
            missing_cells=missing_cells,
            missing_pct=missing_pct,
            duplicate_rows=duplicate_rows,
            duplicate_pct=duplicate_pct,
            quality_score=quality_score,
            columns=columns,
            chart_data=chart_data,
            preview_rows=preview_rows,
            profile_summary=profile_summary,
        )

    def _dtype_label(self, series: pd.Series) -> str:
        if pd.api.types.is_numeric_dtype(series):
            return "numeric"
        if pd.api.types.is_datetime64_any_dtype(series):
            return "datetime"
        if pd.api.types.is_bool_dtype(series):
            return "other"
        return "categorical"

    def _quality_score(
        self,
        *,
        missing_pct: float,
        duplicate_pct: float,
        column_count: int,
        row_count: int,
    ) -> float:
        score = 100.0
        score -= min(40.0, missing_pct * 0.8)
        score -= min(25.0, duplicate_pct * 1.2)
        if column_count == 0:
            score -= 20
        if row_count < 5:
            score -= 10
        return round(max(0.0, min(100.0, score)), 1)


def _safe_float(value: object) -> float | None:
    try:
        if value is None or (isinstance(value, float) and pd.isna(value)):
            return None
        return round(float(value), 4)  # type: ignore[arg-type]
    except (TypeError, ValueError):
        return None


def _jsonable(value: object) -> object:
    if value is None:
        return None
    if isinstance(value, (str, int, float, bool)):
        if isinstance(value, float) and pd.isna(value):
            return None
        return value
    if pd.isna(value):
        return None
    if hasattr(value, "isoformat"):
        return value.isoformat()  # type: ignore[no-any-return]
    return str(value)


def get_data_processing_service() -> DataProcessingService:
    return DataProcessingService()
