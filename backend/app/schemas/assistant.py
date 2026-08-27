"""AI Assistant request/response schemas."""

from datetime import datetime
from uuid import UUID

from pydantic import Field

from app.schemas.common import APIModel


class ConversationCreate(APIModel):
    title: str | None = Field(default=None, max_length=200)


class ConversationUpdate(APIModel):
    title: str = Field(min_length=1, max_length=200)


class ConversationSummary(APIModel):
    id: UUID
    title: str
    created_at: datetime
    updated_at: datetime
    message_count: int = 0
    preview: str | None = None


class MessageCreate(APIModel):
    content: str = Field(min_length=1, max_length=8000)


class TokenUsagePublic(APIModel):
    prompt_tokens: int = 0
    completion_tokens: int = 0
    total_tokens: int = 0


class MessagePublic(APIModel):
    id: UUID
    role: str
    content: str
    created_at: datetime
    model: str | None = None
    prompt_tokens: int | None = None
    completion_tokens: int | None = None
    total_tokens: int | None = None


class ConversationDetail(APIModel):
    id: UUID
    title: str
    created_at: datetime
    updated_at: datetime
    messages: list[MessagePublic]


class SendMessageResponse(APIModel):
    user_message: MessagePublic
    assistant_message: MessagePublic
    conversation: ConversationSummary
    usage: TokenUsagePublic | None = None


class ChatRequest(APIModel):
    """POST /api/chat body."""

    conversation_id: UUID
    message: str = Field(min_length=1, max_length=8000)


class ChatResponse(APIModel):
    """POST /api/chat response."""

    response: str
    conversation_id: UUID
    user_message: MessagePublic
    assistant_message: MessagePublic
    usage: TokenUsagePublic | None = None
    conversation: ConversationSummary
    timestamp: datetime
