"""Chat completion HTTP API — POST /api/chat and /api/v1/chat."""

from typing import Annotated

from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.api.deps import CurrentUser, get_db
from app.schemas.assistant import ChatRequest, ChatResponse
from app.services.assistant_service import AssistantService

router = APIRouter(tags=["chat"])


def get_assistant_service(db: Annotated[Session, Depends(get_db)]) -> AssistantService:
    return AssistantService(db)


AssistantSvc = Annotated[AssistantService, Depends(get_assistant_service)]


@router.post("/chat", response_model=ChatResponse)
def create_chat_completion(
    payload: ChatRequest,
    current_user: CurrentUser,
    assistant: AssistantSvc,
) -> ChatResponse:
    """
    Send a user message in a conversation and return the AI response.

    Persists both messages with token usage and timestamps.
    Requires `OPENAI_API_KEY` in the server environment.
    """
    return assistant.chat(current_user.id, payload)
