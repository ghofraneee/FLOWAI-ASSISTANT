"""Text extraction and validation for PDF, DOCX, and TXT uploads."""

from __future__ import annotations

import io
from dataclasses import dataclass
from pathlib import Path

from docx import Document as DocxDocument
from pypdf import PdfReader

from app.core.config import get_settings
from app.core.exceptions import ValidationError
from app.core.logging import get_logger

logger = get_logger(__name__)
settings = get_settings()

ALLOWED_EXTENSIONS = frozenset({"pdf", "docx", "txt"})
ALLOWED_MIME_TYPES = frozenset(
    {
        "application/pdf",
        "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
        "text/plain",
        "application/octet-stream",  # some browsers for docx
    }
)


@dataclass(frozen=True)
class ValidatedUpload:
    original_filename: str
    file_type: str
    mime_type: str
    size_bytes: int
    data: bytes


@dataclass(frozen=True)
class ExtractionResult:
    text: str
    char_count: int
    truncated: bool


class DocumentProcessingService:
    """Validate uploads and extract plain text."""

    def __init__(self) -> None:
        self._max_bytes = settings.DOCUMENT_MAX_SIZE_MB * 1024 * 1024
        self._max_text_chars = settings.DOCUMENT_MAX_TEXT_CHARS

    def validate_upload(
        self,
        *,
        filename: str,
        content_type: str | None,
        data: bytes,
    ) -> ValidatedUpload:
        if not data:
            raise ValidationError("File is empty", code="empty_file")

        size = len(data)
        if size > self._max_bytes:
            raise ValidationError(
                f"File exceeds {settings.DOCUMENT_MAX_SIZE_MB} MB limit",
                code="file_too_large",
            )

        safe_name = Path(filename or "document").name
        ext = safe_name.rsplit(".", 1)[-1].lower() if "." in safe_name else ""
        if ext not in ALLOWED_EXTENSIONS:
            raise ValidationError(
                "Unsupported file type. Allowed: PDF, DOCX, TXT",
                code="unsupported_file_type",
            )

        mime = (content_type or "application/octet-stream").split(";")[0].strip().lower()
        if mime not in ALLOWED_MIME_TYPES:
            raise ValidationError(
                "Unsupported MIME type",
                code="unsupported_mime_type",
            )

        return ValidatedUpload(
            original_filename=safe_name,
            file_type=ext,
            mime_type=mime,
            size_bytes=size,
            data=data,
        )

    def extract_text(self, *, file_type: str, data: bytes) -> ExtractionResult:
        try:
            if file_type == "pdf":
                raw = self._extract_pdf(data)
            elif file_type == "docx":
                raw = self._extract_docx(data)
            elif file_type == "txt":
                raw = self._extract_txt(data)
            else:
                raise ValidationError(
                    "Unsupported file type",
                    code="unsupported_file_type",
                )
        except ValidationError:
            raise
        except Exception as exc:  # noqa: BLE001
            logger.exception("text_extraction_failed", exc_info=exc)
            raise ValidationError(
                "Could not extract text from this document",
                code="extraction_failed",
            ) from exc

        text = raw.strip()
        if not text:
            raise ValidationError(
                "No readable text found in document",
                code="no_text_extracted",
            )

        truncated = False
        if len(text) > self._max_text_chars:
            text = text[: self._max_text_chars]
            truncated = True

        return ExtractionResult(text=text, char_count=len(text), truncated=truncated)

    def context_for_ai(self, text: str) -> tuple[str, bool]:
        limit = settings.DOCUMENT_AI_CONTEXT_CHARS
        if len(text) <= limit:
            return text, False
        return text[:limit], True

    def _extract_pdf(self, data: bytes) -> str:
        reader = PdfReader(io.BytesIO(data))
        parts: list[str] = []
        for page in reader.pages:
            page_text = page.extract_text() or ""
            if page_text.strip():
                parts.append(page_text)
        return "\n\n".join(parts)

    def _extract_docx(self, data: bytes) -> str:
        doc = DocxDocument(io.BytesIO(data))
        parts = [p.text.strip() for p in doc.paragraphs if p.text.strip()]
        return "\n".join(parts)

    def _extract_txt(self, data: bytes) -> str:
        for encoding in ("utf-8", "utf-8-sig", "latin-1"):
            try:
                return data.decode(encoding)
            except UnicodeDecodeError:
                continue
        raise ValidationError(
            "Could not decode text file",
            code="text_decode_failed",
        )


def get_document_processing_service() -> DocumentProcessingService:
    return DocumentProcessingService()
