"""Authentication HTTP routes."""

from datetime import timedelta

from fastapi import APIRouter, Request, Response, status

from app.api.deps import AuthSvc, CurrentUser, get_user_agent
from app.core.config import get_settings
from app.schemas.auth import (
    MessageResponse,
    TokenResponse,
    UserLoginRequest,
    UserPublic,
    UserRegisterRequest,
)
from app.services.auth_service import to_public_user

router = APIRouter(prefix="/auth", tags=["auth"])
settings = get_settings()


def _set_refresh_cookie(response: Response, refresh_token: str) -> None:
    response.set_cookie(
        key=settings.REFRESH_COOKIE_NAME,
        value=refresh_token,
        httponly=True,
        secure=settings.AUTH_COOKIE_SECURE or settings.is_production,
        samesite="lax",
        max_age=int(timedelta(days=settings.REFRESH_TOKEN_EXPIRE_DAYS).total_seconds()),
        path="/",
    )


def _clear_refresh_cookie(response: Response) -> None:
    response.delete_cookie(
        key=settings.REFRESH_COOKIE_NAME,
        path="/",
        httponly=True,
        samesite="lax",
        secure=settings.AUTH_COOKIE_SECURE or settings.is_production,
    )


@router.post(
    "/register",
    response_model=TokenResponse,
    status_code=status.HTTP_201_CREATED,
)
def register(
    payload: UserRegisterRequest,
    request: Request,
    response: Response,
    auth: AuthSvc,
) -> TokenResponse:
    result = auth.register(payload, user_agent=get_user_agent(request))
    _set_refresh_cookie(response, result.refresh_token)
    return result.tokens


@router.post("/login", response_model=TokenResponse)
def login(
    payload: UserLoginRequest,
    request: Request,
    response: Response,
    auth: AuthSvc,
) -> TokenResponse:
    result = auth.login(payload, user_agent=get_user_agent(request))
    _set_refresh_cookie(response, result.refresh_token)
    return result.tokens


@router.post("/refresh", response_model=TokenResponse)
def refresh(
    request: Request,
    response: Response,
    auth: AuthSvc,
) -> TokenResponse:
    raw = request.cookies.get(settings.REFRESH_COOKIE_NAME)
    result = auth.refresh(raw, user_agent=get_user_agent(request))
    _set_refresh_cookie(response, result.refresh_token)
    return result.tokens


@router.post("/logout", response_model=MessageResponse)
def logout(
    request: Request,
    response: Response,
    auth: AuthSvc,
) -> MessageResponse:
    raw = request.cookies.get(settings.REFRESH_COOKIE_NAME)
    auth.logout(raw)
    _clear_refresh_cookie(response)
    return MessageResponse(message="Logged out")


@router.get("/me", response_model=UserPublic)
def me(current_user: CurrentUser) -> UserPublic:
    return to_public_user(current_user)
