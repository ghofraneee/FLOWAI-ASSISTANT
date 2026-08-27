"""AI Assistant HTTP routes."""

from typing import Annotated
from uuid import UUID

from fastapi import APIRouter, Depends, status
from sqlalchemy.orm import Session

from app.api.deps import CurrentUser, get_db
from app.schemas.assistant import (
    ConversationCreate,
    ConversationDetail,
    ConversationSummary,
    ConversationUpdate,
    MessageCreate,
    SendMessageResponse,
)
from app.schemas.auth import MessageResponse
from app.services.assistant_service import AssistantService

router = APIRouter(prefix="/assistant", tags=["assistant"])


def get_assistant_service(db: Annotated[Session, Depends(get_db)]) -> AssistantService:
    return AssistantService(db)


AssistantSvc = Annotated[AssistantService, Depends(get_assistant_service)]


@router.get("/conversations", response_model=list[ConversationSummary])
def list_conversations(
    current_user: CurrentUser,
    assistant: AssistantSvc,
) -> list[ConversationSummary]:
    return assistant.list_conversations(current_user.id)


@router.post(
    "/conversations",
    response_model=ConversationSummary,
    status_code=status.HTTP_201_CREATED,
)
def create_conversation(
    current_user: CurrentUser,
    assistant: AssistantSvc,
    payload: ConversationCreate | None = None,
) -> ConversationSummary:
    return assistant.create_conversation(current_user.id, payload)


@router.get("/conversations/{conversation_id}", response_model=ConversationDetail)
def get_conversation(
    conversation_id: UUID,
    current_user: CurrentUser,
    assistant: AssistantSvc,
) -> ConversationDetail:
    return assistant.get_conversation(conversation_id, current_user.id)


@router.patch("/conversations/{conversation_id}", response_model=ConversationSummary)
def rename_conversation(
    conversation_id: UUID,
    payload: ConversationUpdate,
    current_user: CurrentUser,
    assistant: AssistantSvc,
) -> ConversationSummary:
    return assistant.rename_conversation(conversation_id, current_user.id, payload)


@router.delete(
    "/conversations/{conversation_id}",
    response_model=MessageResponse,
    status_code=status.HTTP_200_OK,
)
def delete_conversation(
    conversation_id: UUID,
    current_user: CurrentUser,
    assistant: AssistantSvc,
) -> MessageResponse:
    assistant.delete_conversation(conversation_id, current_user.id)
    return MessageResponse(message="Conversation deleted")


@router.post(
    "/conversations/{conversation_id}/messages",
    response_model=SendMessageResponse,
    status_code=status.HTTP_201_CREATED,
)
def send_message(
    conversation_id: UUID,
    payload: MessageCreate,
    current_user: CurrentUser,
    assistant: AssistantSvc,
) -> SendMessageResponse:
    return assistant.send_message(conversation_id, current_user.id, payload)
