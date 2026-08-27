"""Prompt templates and message assembly for the AI Assistant."""

from __future__ import annotations

from dataclasses import dataclass


SYSTEM_PROMPT = """You are FlowAI Assistant, an AI helper for business automation.

Help users with document analysis, data insights, report drafts, and workflow ideas.
Be clear, concise, and practical. Prefer structured markdown when it improves readability
(headings, bullet lists, short code blocks). Do not invent confidential company data.
If information is missing, ask a focused follow-up question."""


@dataclass(frozen=True)
class PromptBundle:
    system: str
    messages: list[dict[str, str]]


class PromptManager:
    """Central place for system prompts and chat history shaping."""

    def __init__(self, system_prompt: str | None = None) -> None:
        self._system_prompt = system_prompt or SYSTEM_PROMPT

    @property
    def system_prompt(self) -> str:
        return self._system_prompt

    def build_chat_messages(
        self,
        *,
        history: list[dict[str, str]],
        max_history_messages: int = 40,
    ) -> PromptBundle:
        """
        Build OpenAI chat messages: system + recent conversation turns.

        History items must use roles: user | assistant | system.
        """
        cleaned: list[dict[str, str]] = []
        for item in history:
            role = (item.get("role") or "").strip().lower()
            content = (item.get("content") or "").strip()
            if role not in {"user", "assistant", "system"} or not content:
                continue
            # Avoid duplicating the global system prompt in history
            if role == "system":
                continue
            cleaned.append({"role": role, "content": content})

        if max_history_messages > 0 and len(cleaned) > max_history_messages:
            cleaned = cleaned[-max_history_messages:]

        messages = [{"role": "system", "content": self._system_prompt}, *cleaned]
        return PromptBundle(system=self._system_prompt, messages=messages)


def get_prompt_manager() -> PromptManager:
    return PromptManager()


DOCUMENT_ANALYSIS_SYSTEM = """You are FlowAI Document Analyzer for business documents.

Analyze the provided document text and respond ONLY with valid JSON (no markdown fences):
{
  "summary": "2-4 sentence executive summary in markdown",
  "key_points": ["important fact or clause 1", "important fact 2", "..."]
}

Rules:
- Extract dates, amounts, parties, obligations, risks, and deadlines when present.
- Use 5-10 concise key_points bullets.
- Do not invent information not supported by the text.
- If the excerpt is truncated, note uncertainty briefly in the summary."""


DOCUMENT_QA_SYSTEM = """You are FlowAI Document Q&A.

Answer questions using ONLY the provided document text.
Be precise and cite relevant details from the document.
If the answer is not in the text, say you cannot find it in the document.
Use clear markdown formatting when helpful."""


class DocumentPromptManager(PromptManager):
    """Prompts tailored for document analysis and Q&A."""

    def build_analysis_messages(
        self,
        *,
        filename: str,
        text: str,
        truncated: bool,
    ) -> list[dict[str, str]]:
        note = (
            "\n\n[Note: document text was truncated for analysis.]"
            if truncated
            else ""
        )
        user_content = (
            f"Document filename: {filename}\n\n"
            f"--- DOCUMENT TEXT ---\n{text}{note}\n--- END ---"
        )
        return [
            {"role": "system", "content": DOCUMENT_ANALYSIS_SYSTEM},
            {"role": "user", "content": user_content},
        ]

    def build_qa_messages(
        self,
        *,
        filename: str,
        text: str,
        truncated: bool,
        question: str,
    ) -> list[dict[str, str]]:
        note = (
            "\n\n[Note: only an excerpt of the document is included.]"
            if truncated
            else ""
        )
        user_content = (
            f"Document: {filename}\n\n"
            f"--- DOCUMENT TEXT ---\n{text}{note}\n--- END ---\n\n"
            f"Question: {question.strip()}"
        )
        return [
            {"role": "system", "content": DOCUMENT_QA_SYSTEM},
            {"role": "user", "content": user_content},
        ]


def get_document_prompt_manager() -> DocumentPromptManager:
    return DocumentPromptManager()
