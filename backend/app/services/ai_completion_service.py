"""
AI completion service — chat replies via OpenAI.

Uses PromptManager for system prompts and OpenAIService for completions,
retries, and token usage.
"""

from __future__ import annotations

from dataclasses import dataclass

from app.core.logging import get_logger
from app.services.openai_service import (
    OpenAIService,
    TokenUsage,
    get_openai_service,
)
from app.services.prompts import PromptManager, get_prompt_manager

logger = get_logger(__name__)


@dataclass
class AICompletionResult:
    content: str
    model: str
    provider: str
    usage: TokenUsage


class AICompletionService:
    """Abstraction over model providers for assistant replies."""

    def __init__(
        self,
        openai: OpenAIService | None = None,
        prompts: PromptManager | None = None,
    ) -> None:
        self._openai = openai or get_openai_service()
        self._prompts = prompts or get_prompt_manager()

    @property
    def model_name(self) -> str:
        return self._openai.default_model

    def generate_reply(
        self,
        *,
        user_message: str,
        conversation_title: str,
        history: list[dict[str, str]] | None = None,
    ) -> AICompletionResult:
        """Generate an assistant reply with prompt assembly and token tracking."""
        bundle = self._prompts.build_chat_messages(history=history or [])

        logger.info(
            "ai_completion_request",
            extra={
                "model": self.model_name,
                "title": conversation_title,
                "message_length": len(user_message),
                "history_turns": max(0, len(bundle.messages) - 1),
            },
        )

        result = self._openai.chat_completion(messages=bundle.messages)

        return AICompletionResult(
            content=result.content,
            model=result.model,
            provider="openai",
            usage=result.usage,
        )


def get_ai_completion_service() -> AICompletionService:
    return AICompletionService()
