"""Assistant feature orchestration — conversations and OpenAI chat."""

from __future__ import annotations

from datetime import UTC, datetime
from uuid import UUID

from sqlalchemy.orm import Session

from app.core.exceptions import NotFoundError
from app.models.conversation import Conversation
from app.repositories.conversation import ConversationRepository, MessageRepository
from app.schemas.assistant import (
    ChatRequest,
    ChatResponse,
    ConversationCreate,
    ConversationDetail,
    ConversationSummary,
    ConversationUpdate,
    MessageCreate,
    MessagePublic,
    SendMessageResponse,
    TokenUsagePublic,
)
from app.services.ai_completion_service import (
    AICompletionService,
    get_ai_completion_service,
)


class AssistantService:
    def __init__(
        self,
        db: Session,
        ai: AICompletionService | None = None,
    ) -> None:
        self.db = db
        self.conversations = ConversationRepository(db)
        self.messages = MessageRepository(db)
        self.ai = ai or get_ai_completion_service()

    def list_conversations(self, user_id: UUID) -> list[ConversationSummary]:
        rows = self.conversations.list_for_user(user_id)
        return [self._to_summary(row) for row in rows]

    def create_conversation(
        self,
        user_id: UUID,
        payload: ConversationCreate | None = None,
    ) -> ConversationSummary:
        title = (payload.title.strip() if payload and payload.title else None) or "New conversation"
        conversation = self.conversations.create(user_id=user_id, title=title)
        self.db.commit()
        self.db.refresh(conversation)
        return self._to_summary(conversation)

    def get_conversation(self, conversation_id: UUID, user_id: UUID) -> ConversationDetail:
        conversation = self._require_conversation(conversation_id, user_id)
        return ConversationDetail(
            id=conversation.id,
            title=conversation.title,
            created_at=conversation.created_at,
            updated_at=conversation.updated_at,
            messages=[MessagePublic.model_validate(m) for m in conversation.messages],
        )

    def rename_conversation(
        self,
        conversation_id: UUID,
        user_id: UUID,
        payload: ConversationUpdate,
    ) -> ConversationSummary:
        conversation = self._require_conversation(conversation_id, user_id)
        conversation.title = payload.title.strip()
        conversation.updated_at = datetime.now(UTC)
        self.db.commit()
        self.db.refresh(conversation)
        return self._to_summary(conversation)

    def delete_conversation(self, conversation_id: UUID, user_id: UUID) -> None:
        conversation = self._require_conversation(conversation_id, user_id)
        self.conversations.delete(conversation)
        self.db.commit()

    def chat(self, user_id: UUID, payload: ChatRequest) -> ChatResponse:
        """POST /api/chat — send user message, store usage, return AI response."""
        result = self.send_message(
            payload.conversation_id,
            user_id,
            MessageCreate(content=payload.message),
        )
        return ChatResponse(
            response=result.assistant_message.content,
            conversation_id=result.conversation.id,
            user_message=result.user_message,
            assistant_message=result.assistant_message,
            usage=result.usage,
            conversation=result.conversation,
            timestamp=result.assistant_message.created_at,
        )

    def send_message(
        self,
        conversation_id: UUID,
        user_id: UUID,
        payload: MessageCreate,
    ) -> SendMessageResponse:
        conversation = self._require_conversation(conversation_id, user_id)
        content = payload.content.strip()

        user_message = self.messages.add(
            conversation_id=conversation.id,
            role="user",
            content=content,
        )

        history = [
            {"role": m.role, "content": m.content}
            for m in self.messages.list_for_conversation(conversation.id)
        ]

        # First user message becomes the title if still default
        if (
            conversation.title == "New conversation"
            and self.conversations.message_count(conversation.id) <= 1
        ):
            conversation.title = content[:80] + ("…" if len(content) > 80 else "")

        try:
            completion = self.ai.generate_reply(
                user_message=content,
                conversation_title=conversation.title,
                history=history,
            )
        except Exception:
            self.db.rollback()
            raise

        assistant_message = self.messages.add(
            conversation_id=conversation.id,
            role="assistant",
            content=completion.content,
            model=completion.model,
            prompt_tokens=completion.usage.prompt_tokens,
            completion_tokens=completion.usage.completion_tokens,
            total_tokens=completion.usage.total_tokens,
        )

        conversation.updated_at = datetime.now(UTC)
        self.db.commit()
        self.db.refresh(user_message)
        self.db.refresh(assistant_message)
        self.db.refresh(conversation)

        usage = TokenUsagePublic(
            prompt_tokens=completion.usage.prompt_tokens,
            completion_tokens=completion.usage.completion_tokens,
            total_tokens=completion.usage.total_tokens,
        )

        return SendMessageResponse(
            user_message=MessagePublic.model_validate(user_message),
            assistant_message=MessagePublic.model_validate(assistant_message),
            conversation=self._to_summary(conversation),
            usage=usage,
        )

    def _require_conversation(self, conversation_id: UUID, user_id: UUID) -> Conversation:
        conversation = self.conversations.get_for_user(conversation_id, user_id)
        if conversation is None:
            raise NotFoundError("Conversation not found", code="conversation_not_found")
        return conversation

    def _to_summary(self, conversation: Conversation) -> ConversationSummary:
        last = self.conversations.last_message(conversation.id)
        preview = None
        if last is not None:
            preview = last.content.strip().replace("\n", " ")
            if len(preview) > 100:
                preview = preview[:97] + "…"
        return ConversationSummary(
            id=conversation.id,
            title=conversation.title,
            created_at=conversation.created_at,
            updated_at=conversation.updated_at,
            message_count=self.conversations.message_count(conversation.id),
            preview=preview,
        )
