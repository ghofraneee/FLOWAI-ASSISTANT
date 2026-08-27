"""Application configuration loaded from environment variables."""

from functools import lru_cache
from pathlib import Path
from typing import Literal

from pydantic import Field, computed_field
from pydantic_settings import BaseSettings, SettingsConfigDict

_BACKEND_ROOT = Path(__file__).resolve().parents[2]
_PROJECT_ROOT = _BACKEND_ROOT.parent


class Settings(BaseSettings):
    model_config = SettingsConfigDict(
        env_file=(
            str(_PROJECT_ROOT / ".env"),
            str(_BACKEND_ROOT / ".env"),
        ),
        env_file_encoding="utf-8",
        case_sensitive=True,
        extra="ignore",
    )

    # Application
    APP_NAME: str = "FlowAI Assistant"
    APP_ENV: Literal["development", "staging", "production"] = "development"
    APP_DEBUG: bool = True
    APP_VERSION: str = "0.1.0"
    SECRET_KEY: str = Field(default="change-me-to-a-long-random-secret")

    # API
    API_HOST: str = "0.0.0.0"
    API_PORT: int = 8000
    API_PREFIX: str = "/api/v1"
    CORS_ORIGINS: str = "http://localhost:3000"

    # Database — SQLite by default for local runs without Docker/Postgres
    DATABASE_URL: str = "sqlite:///./flowai.db"
    DB_ECHO: bool = False
    DB_POOL_SIZE: int = 5
    DB_MAX_OVERFLOW: int = 10

    # Auth / JWT
    JWT_ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 15
    REFRESH_TOKEN_EXPIRE_DAYS: int = 14
    REFRESH_COOKIE_NAME: str = "flowai_refresh_token"
    AUTH_COOKIE_SECURE: bool = False  # set true behind HTTPS in production

    # OpenAI — never commit real keys; load from .env only
    OPENAI_API_KEY: str = ""
    OPENAI_MODEL: str = "gpt-4o"
    OPENAI_TIMEOUT_SECONDS: int = 60
    OPENAI_MAX_RETRIES: int = 3
    OPENAI_RETRY_BASE_DELAY_SECONDS: float = 0.8
    OPENAI_MAX_TOKENS: int = 2048
    OPENAI_TEMPERATURE: float = 0.7

    # Document uploads — files stored outside web root; keys never in frontend
    DOCUMENT_UPLOAD_DIR: str = "uploads"
    DOCUMENT_MAX_SIZE_MB: int = 10
    DOCUMENT_MAX_TEXT_CHARS: int = 120_000
    DOCUMENT_AI_CONTEXT_CHARS: int = 14_000

    # Analytics uploads (CSV / Excel)
    ANALYTICS_UPLOAD_DIR: str = "uploads/analytics"
    ANALYTICS_MAX_SIZE_MB: int = 15
    ANALYTICS_MAX_ROWS: int = 100_000
    ANALYTICS_PREVIEW_ROWS: int = 50

    # Logging
    LOG_LEVEL: str = "INFO"
    LOG_FORMAT: Literal["json", "console"] = "json"

    @computed_field  # type: ignore[prop-decorator]
    @property
    def cors_origins_list(self) -> list[str]:
        return [origin.strip() for origin in self.CORS_ORIGINS.split(",") if origin.strip()]

    @property
    def is_production(self) -> bool:
        return self.APP_ENV == "production"


@lru_cache
def get_settings() -> Settings:
    return Settings()
