"""Data Analytics API schemas."""

from __future__ import annotations

import json
from datetime import datetime
from typing import Any
from uuid import UUID

from app.schemas.common import APIModel


class DatasetSummary(APIModel):
    id: UUID
    original_filename: str
    file_type: str
    size_bytes: int
    status: str
    row_count: int | None = None
    column_count: int | None = None
    quality_score: float | None = None
    created_at: datetime
    updated_at: datetime


class DatasetAnalysisPublic(APIModel):
    quality_score: float
    profile: dict[str, Any]
    columns: list[dict[str, Any]]
    charts: dict[str, Any]
    preview_rows: list[dict[str, Any]]
    insights: list[str]
    recommendations: list[str]
    model: str | None = None
    prompt_tokens: int = 0
    completion_tokens: int = 0
    total_tokens: int = 0
    created_at: datetime

    @classmethod
    def from_orm_row(cls, row) -> DatasetAnalysisPublic:
        rec = _load_json(row.recommendations_json, {})
        return cls(
            quality_score=row.quality_score,
            profile=_load_json(row.profile_json, {}),
            columns=_load_json(row.column_stats_json, []),
            charts=_load_json(row.chart_data_json, {}),
            preview_rows=_load_json(row.preview_rows_json, []),
            insights=list(rec.get("insights") or []),
            recommendations=list(rec.get("recommendations") or []),
            model=row.model,
            prompt_tokens=row.prompt_tokens,
            completion_tokens=row.completion_tokens,
            total_tokens=row.total_tokens,
            created_at=row.created_at,
        )


class DatasetDetail(APIModel):
    id: UUID
    original_filename: str
    file_type: str
    mime_type: str
    size_bytes: int
    status: str
    error_message: str | None = None
    row_count: int | None = None
    column_count: int | None = None
    quality_score: float | None = None
    created_at: datetime
    updated_at: datetime
    analysis: DatasetAnalysisPublic | None = None


def _load_json(raw: str, default: Any) -> Any:
    try:
        return json.loads(raw)
    except (json.JSONDecodeError, TypeError):
        return default
