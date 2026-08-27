"""Central exception types and FastAPI error handlers."""

from __future__ import annotations

from typing import Any

from fastapi import FastAPI, Request, status
from fastapi.exceptions import RequestValidationError
from fastapi.responses import JSONResponse
from starlette.exceptions import HTTPException as StarletteHTTPException

from app.core.logging import get_logger

logger = get_logger(__name__)


class AppError(Exception):
    """Base application error."""

    def __init__(
        self,
        message: str,
        *,
        code: str = "app_error",
        status_code: int = status.HTTP_400_BAD_REQUEST,
        details: dict[str, Any] | None = None,
    ) -> None:
        super().__init__(message)
        self.message = message
        self.code = code
        self.status_code = status_code
        self.details = details or {}


class NotFoundError(AppError):
    def __init__(self, message: str = "Resource not found", **kwargs: Any) -> None:
        super().__init__(
            message,
            code=kwargs.pop("code", "not_found"),
            status_code=status.HTTP_404_NOT_FOUND,
            **kwargs,
        )


class ConflictError(AppError):
    def __init__(self, message: str = "Conflict", **kwargs: Any) -> None:
        super().__init__(
            message,
            code=kwargs.pop("code", "conflict"),
            status_code=status.HTTP_409_CONFLICT,
            **kwargs,
        )


class UnauthorizedError(AppError):
    def __init__(self, message: str = "Unauthorized", **kwargs: Any) -> None:
        super().__init__(
            message,
            code=kwargs.pop("code", "unauthorized"),
            status_code=status.HTTP_401_UNAUTHORIZED,
            **kwargs,
        )


class ForbiddenError(AppError):
    def __init__(self, message: str = "Forbidden", **kwargs: Any) -> None:
        super().__init__(
            message,
            code=kwargs.pop("code", "forbidden"),
            status_code=status.HTTP_403_FORBIDDEN,
            **kwargs,
        )


class AIServiceError(AppError):
    """Raised when the AI provider call fails after retries."""

    def __init__(
        self,
        message: str = "AI service request failed",
        **kwargs: Any,
    ) -> None:
        super().__init__(
            message,
            code=kwargs.pop("code", "ai_service_error"),
            status_code=kwargs.pop(
                "status_code",
                status.HTTP_502_BAD_GATEWAY,
            ),
            **kwargs,
        )


class ValidationError(AppError):
    """Raised for invalid uploads or request payloads."""

    def __init__(self, message: str = "Validation failed", **kwargs: Any) -> None:
        super().__init__(
            message,
            code=kwargs.pop("code", "validation_error"),
            status_code=kwargs.pop(
                "status_code",
                status.HTTP_422_UNPROCESSABLE_ENTITY,
            ),
            **kwargs,
        )


def _error_body(
    *,
    code: str,
    message: str,
    details: Any = None,
) -> dict[str, Any]:
    body: dict[str, Any] = {"error": {"code": code, "message": message}}
    if details is not None:
        body["error"]["details"] = details
    return body


def register_exception_handlers(app: FastAPI) -> None:
    @app.exception_handler(AppError)
    async def app_error_handler(_request: Request, exc: AppError) -> JSONResponse:
        logger.warning(
            "application_error",
            extra={"error_code": exc.code, "error_message": exc.message},
        )
        return JSONResponse(
            status_code=exc.status_code,
            content=_error_body(
                code=exc.code,
                message=exc.message,
                details=exc.details or None,
            ),
        )

    @app.exception_handler(RequestValidationError)
    async def validation_error_handler(
        _request: Request, exc: RequestValidationError
    ) -> JSONResponse:
        return JSONResponse(
            status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
            content=_error_body(
                code="validation_error",
                message="Request validation failed",
                details=exc.errors(),
            ),
        )

    @app.exception_handler(StarletteHTTPException)
    async def http_exception_handler(
        _request: Request, exc: StarletteHTTPException
    ) -> JSONResponse:
        return JSONResponse(
            status_code=exc.status_code,
            content=_error_body(
                code="http_error",
                message=str(exc.detail),
            ),
        )

    @app.exception_handler(Exception)
    async def unhandled_exception_handler(
        _request: Request, exc: Exception
    ) -> JSONResponse:
        logger.exception("unhandled_exception", exc_info=exc)
        return JSONResponse(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            content=_error_body(
                code="internal_error",
                message="An unexpected error occurred",
            ),
        )
