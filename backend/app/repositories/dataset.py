"""Data access for datasets and analyses."""

from __future__ import annotations

from uuid import UUID

from sqlalchemy import select
from sqlalchemy.orm import Session, selectinload

from app.models.dataset import Dataset, DatasetAnalysis


class DatasetRepository:
    def __init__(self, db: Session) -> None:
        self.db = db

    def list_for_user(self, user_id: UUID) -> list[Dataset]:
        stmt = (
            select(Dataset)
            .where(Dataset.user_id == user_id)
            .order_by(Dataset.created_at.desc())
        )
        return list(self.db.scalars(stmt).all())

    def get_for_user(self, dataset_id: UUID, user_id: UUID) -> Dataset | None:
        stmt = (
            select(Dataset)
            .where(Dataset.id == dataset_id, Dataset.user_id == user_id)
            .options(selectinload(Dataset.analysis))
        )
        return self.db.scalars(stmt).first()

    def create(
        self,
        *,
        user_id: UUID,
        original_filename: str,
        stored_filename: str,
        file_type: str,
        mime_type: str,
        size_bytes: int,
        storage_path: str,
        status: str = "processing",
    ) -> Dataset:
        row = Dataset(
            user_id=user_id,
            original_filename=original_filename,
            stored_filename=stored_filename,
            file_type=file_type,
            mime_type=mime_type,
            size_bytes=size_bytes,
            storage_path=storage_path,
            status=status,
        )
        self.db.add(row)
        self.db.flush()
        return row

    def delete(self, dataset: Dataset) -> None:
        self.db.delete(dataset)
        self.db.flush()


class DatasetAnalysisRepository:
    def __init__(self, db: Session) -> None:
        self.db = db

    def upsert(
        self,
        *,
        dataset_id: UUID,
        profile_json: str,
        column_stats_json: str,
        chart_data_json: str,
        preview_rows_json: str,
        recommendations_json: str,
        quality_score: float,
        model: str | None,
        prompt_tokens: int,
        completion_tokens: int,
        total_tokens: int,
    ) -> DatasetAnalysis:
        existing = self.db.scalars(
            select(DatasetAnalysis).where(DatasetAnalysis.dataset_id == dataset_id)
        ).first()
        if existing:
            existing.profile_json = profile_json
            existing.column_stats_json = column_stats_json
            existing.chart_data_json = chart_data_json
            existing.preview_rows_json = preview_rows_json
            existing.recommendations_json = recommendations_json
            existing.quality_score = quality_score
            existing.model = model
            existing.prompt_tokens = prompt_tokens
            existing.completion_tokens = completion_tokens
            existing.total_tokens = total_tokens
            self.db.flush()
            return existing

        row = DatasetAnalysis(
            dataset_id=dataset_id,
            profile_json=profile_json,
            column_stats_json=column_stats_json,
            chart_data_json=chart_data_json,
            preview_rows_json=preview_rows_json,
            recommendations_json=recommendations_json,
            quality_score=quality_score,
            model=model,
            prompt_tokens=prompt_tokens,
            completion_tokens=completion_tokens,
            total_tokens=total_tokens,
        )
        self.db.add(row)
        self.db.flush()
        return row
