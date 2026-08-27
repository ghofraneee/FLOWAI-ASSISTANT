"""AI-powered document summary, key points, and Q&A."""

from __future__ import annotations

import json
import re
from dataclasses import dataclass

from app.core.exceptions import AIServiceError
from app.core.logging import get_logger
from app.services.openai_service import OpenAIService, TokenUsage, get_openai_service
from app.services.prompts import DocumentPromptManager, get_document_prompt_manager

logger = get_logger(__name__)


@dataclass(frozen=True)
class DocumentAnalysisResult:
    summary: str
    key_points: list[str]
    model: str
    usage: TokenUsage


@dataclass(frozen=True)
class DocumentQAResult:
    answer: str
    model: str
    usage: TokenUsage


class DocumentAnalysisService:
    """OpenAI calls specialized for document understanding."""

    def __init__(
        self,
        openai: OpenAIService | None = None,
        prompts: DocumentPromptManager | None = None,
    ) -> None:
        self._openai = openai or get_openai_service()
        self._prompts = prompts or get_document_prompt_manager()

    def analyze(
        self,
        *,
        filename: str,
        text: str,
        truncated: bool,
    ) -> DocumentAnalysisResult:
        messages = self._prompts.build_analysis_messages(
            filename=filename,
            text=text,
            truncated=truncated,
        )
        completion = self._openai.chat_completion(
            messages=messages,
            temperature=0.2,
            max_tokens=1800,
        )
        summary, key_points = self._parse_analysis(completion.content)
        return DocumentAnalysisResult(
            summary=summary,
            key_points=key_points,
            model=completion.model,
            usage=completion.usage,
        )

    def answer_question(
        self,
        *,
        filename: str,
        text: str,
        truncated: bool,
        question: str,
    ) -> DocumentQAResult:
        messages = self._prompts.build_qa_messages(
            filename=filename,
            text=text,
            truncated=truncated,
            question=question,
        )
        completion = self._openai.chat_completion(
            messages=messages,
            temperature=0.3,
            max_tokens=1500,
        )
        return DocumentQAResult(
            answer=completion.content.strip(),
            model=completion.model,
            usage=completion.usage,
        )

    def _parse_analysis(self, raw: str) -> tuple[str, list[str]]:
        cleaned = raw.strip()
        if cleaned.startswith("```"):
            cleaned = re.sub(r"^```(?:json)?\s*", "", cleaned)
            cleaned = re.sub(r"\s*```$", "", cleaned)

        try:
            payload = json.loads(cleaned)
            summary = str(payload.get("summary", "")).strip()
            points_raw = payload.get("key_points") or []
            key_points = [
                str(p).strip() for p in points_raw if str(p).strip()
            ]
            if summary and key_points:
                return summary, key_points
        except json.JSONDecodeError:
            logger.warning("document_analysis_json_fallback")

        # Fallback: treat entire response as summary
        return cleaned, self._bullet_fallback(cleaned)

    def _bullet_fallback(self, text: str) -> list[str]:
        lines = [ln.strip("-•* \t") for ln in text.splitlines()]
        bullets = [ln for ln in lines if ln and len(ln) < 300][:8]
        return bullets or ["See summary above for important details."]


def get_document_analysis_service() -> DocumentAnalysisService:
    return DocumentAnalysisService()
