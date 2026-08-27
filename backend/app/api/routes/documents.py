"""Document Analyzer HTTP routes."""

from typing import Annotated
from uuid import UUID

from fastapi import APIRouter, Depends, File, UploadFile, status
from sqlalchemy.orm import Session

from app.api.deps import CurrentUser, get_db
from app.schemas.auth import MessageResponse
from app.schemas.document import (
    DocumentDetail,
    DocumentQuestionCreate,
    DocumentQuestionResponse,
    DocumentSummary,
)
from app.services.document_service import DocumentService

router = APIRouter(prefix="/documents", tags=["documents"])


def get_document_service(db: Annotated[Session, Depends(get_db)]) -> DocumentService:
    return DocumentService(db)


DocumentSvc = Annotated[DocumentService, Depends(get_document_service)]


@router.get("", response_model=list[DocumentSummary])
def list_documents(
    current_user: CurrentUser,
    documents: DocumentSvc,
) -> list[DocumentSummary]:
    return documents.list_documents(current_user.id)


@router.post(
    "/upload",
    response_model=DocumentDetail,
    status_code=status.HTTP_201_CREATED,
)
async def upload_document(
    current_user: CurrentUser,
    documents: DocumentSvc,
    file: UploadFile = File(...),
) -> DocumentDetail:
    """Upload PDF, DOCX, or TXT — extract text and run AI analysis."""
    return await documents.upload_document(current_user.id, file)


@router.get("/{document_id}", response_model=DocumentDetail)
def get_document(
    document_id: UUID,
    current_user: CurrentUser,
    documents: DocumentSvc,
) -> DocumentDetail:
    return documents.get_document(document_id, current_user.id)


@router.post(
    "/{document_id}/questions",
    response_model=DocumentQuestionResponse,
    status_code=status.HTTP_201_CREATED,
)
def ask_document_question(
    document_id: UUID,
    payload: DocumentQuestionCreate,
    current_user: CurrentUser,
    documents: DocumentSvc,
) -> DocumentQuestionResponse:
    return documents.ask_question(document_id, current_user.id, payload)


@router.delete(
    "/{document_id}",
    response_model=MessageResponse,
    status_code=status.HTTP_200_OK,
)
def delete_document(
    document_id: UUID,
    current_user: CurrentUser,
    documents: DocumentSvc,
) -> MessageResponse:
    documents.delete_document(document_id, current_user.id)
    return MessageResponse(message="Document deleted")
