"""Document Analyzer orchestration — upload, extract, analyze, Q&A."""

from __future__ import annotations

import json
from datetime import UTC, datetime
from uuid import UUID

from fastapi import UploadFile
from sqlalchemy.orm import Session

from app.core.exceptions import AppError, NotFoundError, ValidationError
from app.core.logging import get_logger
from app.models.document import Document
from app.repositories.document import (
    DocumentAnalysisRepository,
    DocumentQuestionRepository,
    DocumentRepository,
)
from app.schemas.document import (
    DocumentAnalysisPublic,
    DocumentDetail,
    DocumentQuestionCreate,
    DocumentQuestionPublic,
    DocumentQuestionResponse,
    DocumentSummary,
)
from app.services.document_analysis_service import (
    DocumentAnalysisService,
    get_document_analysis_service,
)
from app.services.document_processing_service import (
    DocumentProcessingService,
    get_document_processing_service,
)
from app.services.file_storage_service import (
    FileStorageService,
    get_file_storage_service,
)

logger = get_logger(__name__)


class DocumentService:
    def __init__(
        self,
        db: Session,
        processing: DocumentProcessingService | None = None,
        analysis: DocumentAnalysisService | None = None,
        storage: FileStorageService | None = None,
    ) -> None:
        self.db = db
        self.documents = DocumentRepository(db)
        self.analyses = DocumentAnalysisRepository(db)
        self.questions = DocumentQuestionRepository(db)
        self.processing = processing or get_document_processing_service()
        self.analysis = analysis or get_document_analysis_service()
        self.storage = storage or get_file_storage_service()

    def list_documents(self, user_id: UUID) -> list[DocumentSummary]:
        rows = self.documents.list_for_user(user_id)
        return [self._to_summary(row) for row in rows]

    def get_document(self, document_id: UUID, user_id: UUID) -> DocumentDetail:
        document = self._require_document(document_id, user_id)
        return self._to_detail(document)

    async def upload_document(self, user_id: UUID, upload: UploadFile) -> DocumentDetail:
        raw = await upload.read()
        validated = self.processing.validate_upload(
            filename=upload.filename or "document",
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

        document = self.documents.create(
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
        self.db.refresh(document)

        try:
            self._process_and_analyze(document, validated.data)
            self.db.commit()
            self.db.refresh(document)
        except Exception as exc:  # noqa: BLE001
            logger.exception("document_pipeline_failed", exc_info=exc)
            self.db.rollback()
            document = self._require_document(document.id, user_id)
            document.status = "failed"
            document.error_message = (
                exc.message if isinstance(exc, AppError) else str(exc)
            )
            document.updated_at = datetime.now(UTC)
            self.db.commit()
            self.db.refresh(document)

        return self._to_detail(document)

    def ask_question(
        self,
        document_id: UUID,
        user_id: UUID,
        payload: DocumentQuestionCreate,
    ) -> DocumentQuestionResponse:
        document = self._require_document(document_id, user_id)
        if document.status != "ready" or not document.extracted_text:
            raise ValidationError(
                "Document is not ready for questions",
                code="document_not_ready",
            )

        ai_text, truncated = self.processing.context_for_ai(document.extracted_text)
        result = self.analysis.answer_question(
            filename=document.original_filename,
            text=ai_text,
            truncated=truncated,
            question=payload.question,
        )

        row = self.questions.add(
            document_id=document.id,
            question=payload.question,
            answer=result.answer,
            model=result.model,
            prompt_tokens=result.usage.prompt_tokens,
            completion_tokens=result.usage.completion_tokens,
            total_tokens=result.usage.total_tokens,
        )
        document.updated_at = datetime.now(UTC)
        self.db.commit()
        self.db.refresh(row)
        self.db.refresh(document)

        return DocumentQuestionResponse(
            question=DocumentQuestionPublic.model_validate(row),
            document=self._to_summary(document),
        )

    def delete_document(self, document_id: UUID, user_id: UUID) -> None:
        document = self._require_document(document_id, user_id)
        self.storage.delete_file(document.storage_path)
        self.documents.delete(document)
        self.db.commit()

    def _process_and_analyze(self, document: Document, data: bytes) -> None:
        extraction = self.processing.extract_text(
            file_type=document.file_type,
            data=data,
        )
        document.extracted_text = extraction.text

        ai_text, truncated = self.processing.context_for_ai(extraction.text)
        analysis = self.analysis.analyze(
            filename=document.original_filename,
            text=ai_text,
            truncated=truncated or extraction.truncated,
        )

        self.analyses.upsert(
            document_id=document.id,
            summary=analysis.summary,
            key_points_json=json.dumps(analysis.key_points),
            model=analysis.model,
            prompt_tokens=analysis.usage.prompt_tokens,
            completion_tokens=analysis.usage.completion_tokens,
            total_tokens=analysis.usage.total_tokens,
        )
        document.status = "ready"
        document.error_message = None
        document.updated_at = datetime.now(UTC)

    def _require_document(self, document_id: UUID, user_id: UUID) -> Document:
        document = self.documents.get_for_user(document_id, user_id)
        if document is None:
            raise NotFoundError("Document not found", code="document_not_found")
        return document

    def _to_summary(self, document: Document) -> DocumentSummary:
        preview = None
        if document.extracted_text:
            preview = document.extracted_text.strip().replace("\n", " ")
            if len(preview) > 120:
                preview = preview[:117] + "…"
        return DocumentSummary(
            id=document.id,
            original_filename=document.original_filename,
            file_type=document.file_type,
            size_bytes=document.size_bytes,
            status=document.status,
            created_at=document.created_at,
            updated_at=document.updated_at,
            has_analysis=document.analysis is not None,
            preview=preview,
        )

    def _to_detail(self, document: Document) -> DocumentDetail:
        analysis = None
        if document.analysis is not None:
            analysis = DocumentAnalysisPublic.from_orm_row(document.analysis)
        return DocumentDetail(
            id=document.id,
            original_filename=document.original_filename,
            file_type=document.file_type,
            mime_type=document.mime_type,
            size_bytes=document.size_bytes,
            status=document.status,
            extracted_text=document.extracted_text,
            error_message=document.error_message,
            created_at=document.created_at,
            updated_at=document.updated_at,
            analysis=analysis,
            questions=[
                DocumentQuestionPublic.model_validate(q) for q in document.questions
            ],
        )
