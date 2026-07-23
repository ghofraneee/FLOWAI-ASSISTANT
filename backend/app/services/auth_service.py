"""Authentication business logic."""

from __future__ import annotations

from dataclasses import dataclass
from datetime import UTC, datetime, timedelta
from uuid import UUID

from sqlalchemy.orm import Session

from app.core.config import get_settings
from app.core.exceptions import ConflictError, UnauthorizedError
from app.core.security import (
    create_access_token,
    create_refresh_token_value,
    hash_password,
    hash_token,
    verify_password,
)
from app.models.user import User
from app.repositories.user import RefreshTokenRepository, UserRepository
from app.schemas.auth import (
    TokenResponse,
    UserLoginRequest,
    UserPublic,
    UserRegisterRequest,
)

settings = get_settings()


@dataclass
class AuthResult:
    tokens: TokenResponse
    refresh_token: str


class AuthService:
    def __init__(self, db: Session) -> None:
        self.db = db
        self.users = UserRepository(db)
        self.refresh_tokens = RefreshTokenRepository(db)

    def register(self, payload: UserRegisterRequest, *, user_agent: str | None) -> AuthResult:
        email = payload.email.lower().strip()
        if self.users.get_by_email(email):
            raise ConflictError(
                "An account with this email already exists",
                code="email_taken",
            )

        user = User(
            email=email,
            full_name=payload.full_name.strip(),
            hashed_password=hash_password(payload.password),
            is_active=True,
        )
        self.users.add(user)
        result = self._issue_session(user, user_agent=user_agent)
        self.db.commit()
        self.db.refresh(user)
        result.tokens.user = UserPublic.model_validate(user)
        return result

    def login(self, payload: UserLoginRequest, *, user_agent: str | None) -> AuthResult:
        user = self.users.get_by_email(payload.email.lower().strip())
        if user is None or not verify_password(payload.password, user.hashed_password):
            raise UnauthorizedError(
                "Invalid email or password",
                code="invalid_credentials",
            )
        if not user.is_active:
            raise UnauthorizedError("Account is disabled", code="account_disabled")

        result = self._issue_session(user, user_agent=user_agent)
        self.db.commit()
        return result

    def refresh(self, raw_refresh: str | None, *, user_agent: str | None) -> AuthResult:
        if not raw_refresh:
            raise UnauthorizedError("Refresh token missing", code="refresh_missing")

        token_row = self.refresh_tokens.get_by_hash(hash_token(raw_refresh))
        if token_row is None or token_row.is_revoked:
            raise UnauthorizedError("Invalid refresh token", code="refresh_invalid")

        expires_at = token_row.expires_at
        if expires_at.tzinfo is None:
            expires_at = expires_at.replace(tzinfo=UTC)
        if datetime.now(UTC) >= expires_at:
            self.refresh_tokens.revoke(token_row)
            self.db.commit()
            raise UnauthorizedError("Refresh token expired", code="refresh_expired")

        user = self.users.get_by_id(token_row.user_id)
        if user is None or not user.is_active:
            self.refresh_tokens.revoke(token_row)
            self.db.commit()
            raise UnauthorizedError("Account unavailable", code="account_unavailable")

        self.refresh_tokens.revoke(token_row)
        result = self._issue_session(user, user_agent=user_agent)
        self.db.commit()
        return result

    def logout(self, raw_refresh: str | None) -> None:
        if not raw_refresh:
            return
        token_row = self.refresh_tokens.get_by_hash(hash_token(raw_refresh))
        if token_row and not token_row.is_revoked:
            self.refresh_tokens.revoke(token_row)
            self.db.commit()

    def get_user(self, user_id: UUID) -> User:
        user = self.users.get_by_id(user_id)
        if user is None or not user.is_active:
            raise UnauthorizedError("User not found or inactive")
        return user

    def _issue_session(self, user: User, *, user_agent: str | None) -> AuthResult:
        access = create_access_token(subject=user.id, extra={"email": user.email})
        refresh = create_refresh_token_value()
        expires_at = datetime.now(UTC) + timedelta(days=settings.REFRESH_TOKEN_EXPIRE_DAYS)
        self.refresh_tokens.create(
            user_id=user.id,
            token_hash=hash_token(refresh),
            expires_at=expires_at,
            user_agent=user_agent,
        )
        tokens = TokenResponse(
            access_token=access,
            expires_in=settings.ACCESS_TOKEN_EXPIRE_MINUTES * 60,
            user=UserPublic.model_validate(user),
        )
        return AuthResult(tokens=tokens, refresh_token=refresh)


def to_public_user(user: User) -> UserPublic:
    return UserPublic.model_validate(user)
