"""Root API router — mount feature routers here as they are added."""

from fastapi import APIRouter

from app.api.routes import analytics, assistant, auth, chat, documents, health

api_router = APIRouter()
api_router.include_router(health.router, tags=["health"])
api_router.include_router(auth.router)
api_router.include_router(assistant.router)
api_router.include_router(chat.router)
api_router.include_router(documents.router)
api_router.include_router(analytics.router)

# Future feature routers:
# api_router.include_router(automation.router, prefix="/automation", tags=["automation"])
# api_router.include_router(reports.router, prefix="/reports", tags=["reports"])
