"""Data Analytics HTTP routes."""

from typing import Annotated
from uuid import UUID

from fastapi import APIRouter, Depends, File, UploadFile, status
from sqlalchemy.orm import Session

from app.api.deps import CurrentUser, get_db
from app.schemas.auth import MessageResponse
from app.schemas.analytics import DatasetDetail, DatasetSummary
from app.services.analytics_service import AnalyticsService

router = APIRouter(prefix="/analytics", tags=["analytics"])


def get_analytics_service(db: Annotated[Session, Depends(get_db)]) -> AnalyticsService:
    return AnalyticsService(db)


AnalyticsSvc = Annotated[AnalyticsService, Depends(get_analytics_service)]


@router.get("/datasets", response_model=list[DatasetSummary])
def list_datasets(
    current_user: CurrentUser,
    analytics: AnalyticsSvc,
) -> list[DatasetSummary]:
    return analytics.list_datasets(current_user.id)


@router.post(
    "/datasets/upload",
    response_model=DatasetDetail,
    status_code=status.HTTP_201_CREATED,
)
async def upload_dataset(
    current_user: CurrentUser,
    analytics: AnalyticsSvc,
    file: UploadFile = File(...),
) -> DatasetDetail:
    """Upload CSV or Excel — profile with pandas and generate AI insights."""
    return await analytics.upload_dataset(current_user.id, file)


@router.get("/datasets/{dataset_id}", response_model=DatasetDetail)
def get_dataset(
    dataset_id: UUID,
    current_user: CurrentUser,
    analytics: AnalyticsSvc,
) -> DatasetDetail:
    return analytics.get_dataset(dataset_id, current_user.id)


@router.delete(
    "/datasets/{dataset_id}",
    response_model=MessageResponse,
    status_code=status.HTTP_200_OK,
)
def delete_dataset(
    dataset_id: UUID,
    current_user: CurrentUser,
    analytics: AnalyticsSvc,
) -> MessageResponse:
    analytics.delete_dataset(dataset_id, current_user.id)
    return MessageResponse(message="Dataset deleted")
