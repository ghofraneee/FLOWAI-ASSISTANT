"""OpenAI client wrapper — foundation only, no product features."""

from openai import OpenAI

from app.core.config import get_settings
from app.core.logging import get_logger

logger = get_logger(__name__)
settings = get_settings()


class OpenAIService:
    """Thin wrapper around the OpenAI SDK for future AI features."""

    def __init__(self) -> None:
        self._client: OpenAI | None = None

    @property
    def client(self) -> OpenAI:
        if self._client is None:
            if not settings.OPENAI_API_KEY:
                logger.warning("openai_api_key_missing")
            self._client = OpenAI(
                api_key=settings.OPENAI_API_KEY or "missing",
                timeout=settings.OPENAI_TIMEOUT_SECONDS,
            )
        return self._client

    @property
    def default_model(self) -> str:
        return settings.OPENAI_MODEL


def get_openai_service() -> OpenAIService:
    return OpenAIService()
