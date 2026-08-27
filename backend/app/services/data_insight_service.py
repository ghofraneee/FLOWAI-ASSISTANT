"""AI recommendations from dataset profiles."""

from __future__ import annotations

import json
import re
from dataclasses import dataclass

from app.core.logging import get_logger
from app.services.openai_service import OpenAIService, TokenUsage, get_openai_service

logger = get_logger(__name__)

ANALYTICS_SYSTEM = """You are FlowAI Data Analyst for business spreadsheets.

Given a dataset profile (rows, columns, missing values, duplicates, quality score,
and column stats), respond ONLY with valid JSON (no markdown fences):
{
  "insights": ["short insight 1", "insight 2", "insight 3"],
  "recommendations": ["actionable recommendation 1", "recommendation 2", "..."]
}

Rules:
- 3-5 insights focused on data quality and business risk/opportunity.
- 3-6 concrete recommendations (cleaning, segmentation, KPIs, next analyses).
- Do not invent columns that are not listed.
- Be concise and practical."""


@dataclass(frozen=True)
class AnalyticsInsightResult:
    insights: list[str]
    recommendations: list[str]
    model: str
    usage: TokenUsage


class DataInsightService:
    def __init__(self, openai: OpenAIService | None = None) -> None:
        self._openai = openai or get_openai_service()

    def generate(
        self,
        *,
        filename: str,
        profile_summary: dict,
        columns: list[dict],
    ) -> AnalyticsInsightResult:
        # Keep prompt compact
        col_preview = columns[:20]
        user_content = (
            f"Filename: {filename}\n"
            f"Profile: {json.dumps(profile_summary)}\n"
            f"Columns (sample): {json.dumps(col_preview)}"
        )
        messages = [
            {"role": "system", "content": ANALYTICS_SYSTEM},
            {"role": "user", "content": user_content},
        ]
        completion = self._openai.chat_completion(
            messages=messages,
            temperature=0.3,
            max_tokens=1200,
        )
        insights, recommendations = self._parse(completion.content)
        return AnalyticsInsightResult(
            insights=insights,
            recommendations=recommendations,
            model=completion.model,
            usage=completion.usage,
        )

    def _parse(self, raw: str) -> tuple[list[str], list[str]]:
        cleaned = raw.strip()
        if cleaned.startswith("```"):
            cleaned = re.sub(r"^```(?:json)?\s*", "", cleaned)
            cleaned = re.sub(r"\s*```$", "", cleaned)
        try:
            payload = json.loads(cleaned)
            insights = [str(x).strip() for x in (payload.get("insights") or []) if str(x).strip()]
            recommendations = [
                str(x).strip()
                for x in (payload.get("recommendations") or [])
                if str(x).strip()
            ]
            if insights or recommendations:
                return insights[:6], recommendations[:8]
        except json.JSONDecodeError:
            logger.warning("analytics_insight_json_fallback")

        lines = [ln.strip("-•* \t") for ln in cleaned.splitlines() if ln.strip()]
        return lines[:3], lines[3:8] or [
            "Review missing values and fill or drop incomplete rows.",
            "Deduplicate records before reporting.",
            "Validate numeric outliers on key metrics.",
        ]


def get_data_insight_service() -> DataInsightService:
    return DataInsightService()
