"""Analytics orchestration — upload, pandas profile, AI recommendations."""

from __future__ import annotations

import json
from datetime import UTC, datetime
from uuid import UUID

from fastapi import UploadFile
from sqlalchemy.orm import Session

from app.core.config import get_settings
from app.core.exceptions import AppError, NotFoundError
from app.core.logging import get_logger
from app.models.dataset import Dataset
from app.repositories.dataset import DatasetAnalysisRepository, DatasetRepository
from app.schemas.analytics import DatasetAnalysisPublic, DatasetDetail, DatasetSummary
from app.services.data_insight_service import (
    DataInsightService,
    get_data_insight_service,
)
from app.services.data_processing_service import (
    DataProcessingService,
    get_data_processing_service,
)
from app.services.file_storage_service import FileStorageService

logger = get_logger(__name__)
settings = get_settings()


class AnalyticsService:
    def __init__(
        self,
        db: Session,
        processing: DataProcessingService | None = None,
        insights: DataInsightService | None = None,
        storage: FileStorageService | None = None,
    ) -> None:
        self.db = db
        self.datasets = DatasetRepository(db)
        self.analyses = DatasetAnalysisRepository(db)
        self.processing = processing or get_data_processing_service()
        self.insights = insights or get_data_insight_service()
        self.storage = storage or FileStorageService(
            base_dir=settings.ANALYTICS_UPLOAD_DIR
        )

    def list_datasets(self, user_id: UUID) -> list[DatasetSummary]:
        return [self._to_summary(row) for row in self.datasets.list_for_user(user_id)]

    def get_dataset(self, dataset_id: UUID, user_id: UUID) -> DatasetDetail:
        return self._to_detail(self._require(dataset_id, user_id))

    async def upload_dataset(self, user_id: UUID, upload: UploadFile) -> DatasetDetail:
        raw = await upload.read()
        validated = self.processing.validate_upload(
            filename=upload.filename or "dataset.csv",
            content_type=upload.content_type,
            data=raw,
        )
        safe_name = self.storage.sanitize_filename(validated.original_filename)
        stored_name, path = self.storage.save_bytes(
            user_id=user_id,
            data=validated.data,
            extension=validated.file_type,
        )
        relative_path = str(path.relative_to(self.storage.root))

        dataset = self.datasets.create(
            user_id=user_id,
            original_filename=safe_name,
            stored_filename=stored_name,
            file_type=validated.file_type,
            mime_type=validated.mime_type,
            size_bytes=validated.size_bytes,
            storage_path=relative_path,
            status="processing",
        )
        self.db.commit()
        self.db.refresh(dataset)

        try:
            self._analyze(dataset, validated.data)
            self.db.commit()
            self.db.refresh(dataset)
        except Exception as exc:  # noqa: BLE001
            logger.exception("analytics_pipeline_failed", exc_info=exc)
            self.db.rollback()
            dataset = self._require(dataset.id, user_id)
            dataset.status = "failed"
            dataset.error_message = (
                exc.message if isinstance(exc, AppError) else str(exc)
            )
            dataset.updated_at = datetime.now(UTC)
            self.db.commit()
            self.db.refresh(dataset)

        return self._to_detail(dataset)

    def delete_dataset(self, dataset_id: UUID, user_id: UUID) -> None:
        dataset = self._require(dataset_id, user_id)
        self.storage.delete_file(dataset.storage_path)
        self.datasets.delete(dataset)
        self.db.commit()

    def _analyze(self, dataset: Dataset, data: bytes) -> None:
        df = self.processing.load_dataframe(file_type=dataset.file_type, data=data)
        profile = self.processing.profile(df)

        insight = self.insights.generate(
            filename=dataset.original_filename,
            profile_summary=profile.profile_summary,
            columns=profile.columns,
        )

        recommendations_payload = {
            "insights": insight.insights,
            "recommendations": insight.recommendations,
        }

        self.analyses.upsert(
            dataset_id=dataset.id,
            profile_json=json.dumps(profile.profile_summary),
            column_stats_json=json.dumps(profile.columns),
            chart_data_json=json.dumps(profile.chart_data),
            preview_rows_json=json.dumps(profile.preview_rows),
            recommendations_json=json.dumps(recommendations_payload),
            quality_score=profile.quality_score,
            model=insight.model,
            prompt_tokens=insight.usage.prompt_tokens,
            completion_tokens=insight.usage.completion_tokens,
            total_tokens=insight.usage.total_tokens,
        )

        dataset.row_count = profile.row_count
        dataset.column_count = profile.column_count
        dataset.quality_score = profile.quality_score
        dataset.status = "ready"
        dataset.error_message = None
        dataset.updated_at = datetime.now(UTC)

    def _require(self, dataset_id: UUID, user_id: UUID) -> Dataset:
        dataset = self.datasets.get_for_user(dataset_id, user_id)
        if dataset is None:
            raise NotFoundError("Dataset not found", code="dataset_not_found")
        return dataset

    def _to_summary(self, dataset: Dataset) -> DatasetSummary:
        return DatasetSummary(
            id=dataset.id,
            original_filename=dataset.original_filename,
            file_type=dataset.file_type,
            size_bytes=dataset.size_bytes,
            status=dataset.status,
            row_count=dataset.row_count,
            column_count=dataset.column_count,
            quality_score=dataset.quality_score,
            created_at=dataset.created_at,
            updated_at=dataset.updated_at,
        )

    def _to_detail(self, dataset: Dataset) -> DatasetDetail:
        analysis = None
        if dataset.analysis is not None:
            analysis = DatasetAnalysisPublic.from_orm_row(dataset.analysis)
        return DatasetDetail(
            id=dataset.id,
            original_filename=dataset.original_filename,
            file_type=dataset.file_type,
            mime_type=dataset.mime_type,
            size_bytes=dataset.size_bytes,
            status=dataset.status,
            error_message=dataset.error_message,
            row_count=dataset.row_count,
            column_count=dataset.column_count,
            quality_score=dataset.quality_score,
            created_at=dataset.created_at,
            updated_at=dataset.updated_at,
            analysis=analysis,
        )
