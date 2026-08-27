"""
OpenAI client wrapper: chat completions, retries, and token usage.

API keys are read from environment settings only and are never logged.
"""

from __future__ import annotations

import time
from dataclasses import dataclass

from openai import (
    APIConnectionError,
    APIStatusError,
    APITimeoutError,
    AuthenticationError,
    OpenAI,
    RateLimitError,
)

from app.core.config import get_settings
from app.core.exceptions import AIServiceError
from app.core.logging import get_logger

logger = get_logger(__name__)
settings = get_settings()


@dataclass(frozen=True)
class TokenUsage:
    prompt_tokens: int
    completion_tokens: int
    total_tokens: int


@dataclass(frozen=True)
class ChatCompletionResult:
    content: str
    model: str
    usage: TokenUsage
    finish_reason: str | None = None


class OpenAIService:
    """Secure OpenAI SDK wrapper with retry and usage tracking."""

    def __init__(self) -> None:
        self._client: OpenAI | None = None

    @property
    def is_configured(self) -> bool:
        return bool(settings.OPENAI_API_KEY and settings.OPENAI_API_KEY.strip())

    @property
    def client(self) -> OpenAI:
        if self._client is None:
            if not self.is_configured:
                raise AIServiceError(
                    "OpenAI API key is not configured",
                    code="openai_not_configured",
                    status_code=503,
                )
            self._client = OpenAI(
                api_key=settings.OPENAI_API_KEY.strip(),
                timeout=settings.OPENAI_TIMEOUT_SECONDS,
                max_retries=0,  # we handle retries explicitly
            )
        return self._client

    @property
    def default_model(self) -> str:
        return settings.OPENAI_MODEL

    def chat_completion(
        self,
        *,
        messages: list[dict[str, str]],
        model: str | None = None,
        temperature: float | None = None,
        max_tokens: int | None = None,
    ) -> ChatCompletionResult:
        """Call chat.completions with exponential backoff on transient errors."""
        if not messages:
            raise AIServiceError(
                "Cannot request a completion without messages",
                code="openai_empty_messages",
                status_code=400,
            )

        model_name = model or self.default_model
        temp = (
            settings.OPENAI_TEMPERATURE if temperature is None else temperature
        )
        tokens = settings.OPENAI_MAX_TOKENS if max_tokens is None else max_tokens
        attempts = max(1, settings.OPENAI_MAX_RETRIES)
        last_error: Exception | None = None

        for attempt in range(1, attempts + 1):
            try:
                response = self.client.chat.completions.create(
                    model=model_name,
                    messages=messages,  # type: ignore[arg-type]
                    temperature=temp,
                    max_tokens=tokens,
                )
                choice = response.choices[0] if response.choices else None
                content = (choice.message.content if choice else None) or ""
                content = content.strip()
                if not content:
                    raise AIServiceError(
                        "OpenAI returned an empty response",
                        code="openai_empty_response",
                    )

                usage_raw = response.usage
                usage = TokenUsage(
                    prompt_tokens=int(getattr(usage_raw, "prompt_tokens", 0) or 0),
                    completion_tokens=int(
                        getattr(usage_raw, "completion_tokens", 0) or 0
                    ),
                    total_tokens=int(getattr(usage_raw, "total_tokens", 0) or 0),
                )

                logger.info(
                    "openai_chat_completion_ok",
                    extra={
                        "model": response.model or model_name,
                        "prompt_tokens": usage.prompt_tokens,
                        "completion_tokens": usage.completion_tokens,
                        "total_tokens": usage.total_tokens,
                        "attempt": attempt,
                    },
                )

                return ChatCompletionResult(
                    content=content,
                    model=response.model or model_name,
                    usage=usage,
                    finish_reason=getattr(choice, "finish_reason", None),
                )
            except AuthenticationError as exc:
                logger.error("openai_auth_failed", extra={"attempt": attempt})
                raise AIServiceError(
                    "OpenAI authentication failed. Check OPENAI_API_KEY.",
                    code="openai_auth_error",
                    status_code=502,
                ) from exc
            except RateLimitError as exc:
                last_error = exc
                if attempt >= attempts:
                    break
                self._backoff(attempt, reason="rate_limit")
            except (APITimeoutError, APIConnectionError) as exc:
                last_error = exc
                if attempt >= attempts:
                    break
                self._backoff(attempt, reason="network")
            except APIStatusError as exc:
                last_error = exc
                # Retry 5xx; surface 4xx immediately (except rate limit above)
                status_code = getattr(exc, "status_code", None) or 502
                if status_code < 500 or attempt >= attempts:
                    logger.error(
                        "openai_api_status_error",
                        extra={
                            "attempt": attempt,
                            "status_code": status_code,
                        },
                    )
                    raise AIServiceError(
                        "OpenAI request failed",
                        code="openai_api_error",
                        status_code=502,
                        details={"provider_status": status_code},
                    ) from exc
                self._backoff(attempt, reason="server_error")
            except AIServiceError:
                raise
            except Exception as exc:  # noqa: BLE001
                logger.exception("openai_unexpected_error", exc_info=exc)
                raise AIServiceError(
                    "Unexpected error while calling OpenAI",
                    code="openai_unexpected_error",
                ) from exc

        logger.error(
            "openai_retries_exhausted",
            extra={"attempts": attempts, "error_type": type(last_error).__name__},
        )
        raise AIServiceError(
            "OpenAI request failed after retries",
            code="openai_retries_exhausted",
        )

    def _backoff(self, attempt: int, *, reason: str) -> None:
        delay = settings.OPENAI_RETRY_BASE_DELAY_SECONDS * (2 ** (attempt - 1))
        logger.warning(
            "openai_retry",
            extra={"attempt": attempt, "delay_seconds": delay, "reason": reason},
        )
        time.sleep(delay)


def get_openai_service() -> OpenAIService:
    return OpenAIService()
