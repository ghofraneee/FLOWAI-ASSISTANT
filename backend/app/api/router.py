"""Root API router — mount feature routers here as they are added."""

from fastapi import APIRouter

from app.api.routes import auth, health

api_router = APIRouter()
api_router.include_router(health.router, tags=["health"])
api_router.include_router(auth.router)

# Future feature routers:
# api_router.include_router(documents.router, prefix="/documents", tags=["documents"])
# api_router.include_router(analytics.router, prefix="/analytics", tags=["analytics"])
# api_router.include_router(automation.router, prefix="/automation", tags=["automation"])
# api_router.include_router(reports.router, prefix="/reports", tags=["reports"])
