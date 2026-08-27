"""Document Analyzer API schemas."""

from __future__ import annotations

import json
from datetime import datetime
from uuid import UUID

from pydantic import Field, field_validator

from app.schemas.common import APIModel


class DocumentSummary(APIModel):
    id: UUID
    original_filename: str
    file_type: str
    size_bytes: int
    status: str
    created_at: datetime
    updated_at: datetime
    has_analysis: bool = False
    preview: str | None = None


class DocumentAnalysisPublic(APIModel):
    summary: str
    key_points: list[str]
    model: str
    prompt_tokens: int
    completion_tokens: int
    total_tokens: int
    created_at: datetime

    @classmethod
    def from_orm_row(cls, row) -> DocumentAnalysisPublic:
        try:
            points = json.loads(row.key_points)
            if not isinstance(points, list):
                points = []
        except json.JSONDecodeError:
            points = []
        return cls(
            summary=row.summary,
            key_points=[str(p) for p in points],
            model=row.model,
            prompt_tokens=row.prompt_tokens,
            completion_tokens=row.completion_tokens,
            total_tokens=row.total_tokens,
            created_at=row.created_at,
        )


class DocumentQuestionPublic(APIModel):
    id: UUID
    question: str
    answer: str
    model: str
    created_at: datetime


class DocumentDetail(APIModel):
    id: UUID
    original_filename: str
    file_type: str
    mime_type: str
    size_bytes: int
    status: str
    extracted_text: str | None = None
    error_message: str | None = None
    created_at: datetime
    updated_at: datetime
    analysis: DocumentAnalysisPublic | None = None
    questions: list[DocumentQuestionPublic] = Field(default_factory=list)


class DocumentQuestionCreate(APIModel):
    question: str = Field(min_length=1, max_length=2000)

    @field_validator("question")
    @classmethod
    def strip_question(cls, value: str) -> str:
        cleaned = value.strip()
        if not cleaned:
            raise ValueError("Question cannot be empty")
        return cleaned


class DocumentQuestionResponse(APIModel):
    question: DocumentQuestionPublic
    document: DocumentSummary
