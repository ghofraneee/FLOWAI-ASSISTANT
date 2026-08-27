"""Data access for documents, analyses, and Q&A."""

from __future__ import annotations

from uuid import UUID

from sqlalchemy import select
from sqlalchemy.orm import Session, selectinload

from app.models.document import Document, DocumentAnalysis, DocumentQuestion


class DocumentRepository:
    def __init__(self, db: Session) -> None:
        self.db = db

    def list_for_user(self, user_id: UUID) -> list[Document]:
        stmt = (
            select(Document)
            .where(Document.user_id == user_id)
            .options(selectinload(Document.analysis))
            .order_by(Document.created_at.desc())
        )
        return list(self.db.scalars(stmt).all())

    def get_for_user(self, document_id: UUID, user_id: UUID) -> Document | None:
        stmt = (
            select(Document)
            .where(Document.id == document_id, Document.user_id == user_id)
            .options(
                selectinload(Document.analysis),
                selectinload(Document.questions),
            )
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
    ) -> Document:
        doc = Document(
            user_id=user_id,
            original_filename=original_filename,
            stored_filename=stored_filename,
            file_type=file_type,
            mime_type=mime_type,
            size_bytes=size_bytes,
            storage_path=storage_path,
            status=status,
        )
        self.db.add(doc)
        self.db.flush()
        return doc

    def delete(self, document: Document) -> None:
        self.db.delete(document)
        self.db.flush()


class DocumentAnalysisRepository:
    def __init__(self, db: Session) -> None:
        self.db = db

    def upsert(
        self,
        *,
        document_id: UUID,
        summary: str,
        key_points_json: str,
        model: str,
        prompt_tokens: int,
        completion_tokens: int,
        total_tokens: int,
    ) -> DocumentAnalysis:
        existing = self.db.scalars(
            select(DocumentAnalysis).where(
                DocumentAnalysis.document_id == document_id
            )
        ).first()
        if existing:
            existing.summary = summary
            existing.key_points = key_points_json
            existing.model = model
            existing.prompt_tokens = prompt_tokens
            existing.completion_tokens = completion_tokens
            existing.total_tokens = total_tokens
            self.db.flush()
            return existing

        row = DocumentAnalysis(
            document_id=document_id,
            summary=summary,
            key_points=key_points_json,
            model=model,
            prompt_tokens=prompt_tokens,
            completion_tokens=completion_tokens,
            total_tokens=total_tokens,
        )
        self.db.add(row)
        self.db.flush()
        return row


class DocumentQuestionRepository:
    def __init__(self, db: Session) -> None:
        self.db = db

    def add(
        self,
        *,
        document_id: UUID,
        question: str,
        answer: str,
        model: str,
        prompt_tokens: int,
        completion_tokens: int,
        total_tokens: int,
    ) -> DocumentQuestion:
        row = DocumentQuestion(
            document_id=document_id,
            question=question,
            answer=answer,
            model=model,
            prompt_tokens=prompt_tokens,
            completion_tokens=completion_tokens,
            total_tokens=total_tokens,
        )
        self.db.add(row)
        self.db.flush()
        return row

    def list_for_document(self, document_id: UUID) -> list[DocumentQuestion]:
        stmt = (
            select(DocumentQuestion)
            .where(DocumentQuestion.document_id == document_id)
            .order_by(DocumentQuestion.created_at.asc())
        )
        return list(self.db.scalars(stmt).all())
