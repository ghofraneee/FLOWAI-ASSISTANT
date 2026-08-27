"""Secure local file storage for uploaded documents."""

from __future__ import annotations

import re
import uuid
from pathlib import Path

from app.core.config import get_settings
from app.core.exceptions import ValidationError
from app.core.logging import get_logger

logger = get_logger(__name__)
settings = get_settings()

_UNSAFE = re.compile(r"[^\w.\- ]+", re.UNICODE)


class FileStorageService:
    """Store uploads under a controlled directory with UUID filenames."""

    def __init__(self, base_dir: str | None = None) -> None:
        backend_root = Path(__file__).resolve().parents[2]
        configured = base_dir or settings.DOCUMENT_UPLOAD_DIR
        root = Path(configured)
        self._root = root if root.is_absolute() else backend_root / root
        self._root.mkdir(parents=True, exist_ok=True)

    @property
    def root(self) -> Path:
        return self._root

    def sanitize_filename(self, name: str) -> str:
        cleaned = (name or "document").strip().replace("\\", "/").split("/")[-1]
        cleaned = _UNSAFE.sub("_", cleaned)
        cleaned = cleaned.strip(". ")
        return cleaned[:200] or "document"

    def user_dir(self, user_id: uuid.UUID) -> Path:
        path = self._root / str(user_id)
        path.mkdir(parents=True, exist_ok=True)
        return path

    def save_bytes(
        self,
        *,
        user_id: uuid.UUID,
        data: bytes,
        extension: str,
    ) -> tuple[str, Path]:
        stored_name = f"{uuid.uuid4()}.{extension.lstrip('.')}"
        dest = self.user_dir(user_id) / stored_name
        dest.write_bytes(data)
        logger.info(
            "document_saved",
            extra={"user_id": str(user_id), "bytes": len(data), "stored": stored_name},
        )
        return stored_name, dest

    def resolve_path(self, storage_path: str) -> Path:
        """Resolve a stored path and block directory traversal."""
        candidate = Path(storage_path)
        if not candidate.is_absolute():
            candidate = self._root / candidate
        resolved = candidate.resolve()
        root_resolved = self._root.resolve()
        if root_resolved not in resolved.parents and resolved != root_resolved:
            raise ValidationError("Invalid storage path", code="invalid_storage_path")
        if not resolved.is_file():
            raise ValidationError("Stored file not found", code="file_not_found")
        return resolved

    def delete_file(self, storage_path: str) -> None:
        try:
            path = self.resolve_path(storage_path)
            path.unlink(missing_ok=True)
        except ValidationError:
            logger.warning("document_delete_skipped", extra={"path": storage_path})


def get_file_storage_service() -> FileStorageService:
    return FileStorageService()
