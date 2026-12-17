"""
Application settings loaded from environment variables / .env file.

Import the singleton via:
    from app.core.config import settings

Validation happens once at import time. Missing required values
will raise a clear error before the app starts serving requests.
"""

from pathlib import Path
from pydantic_settings import BaseSettings, SettingsConfigDict

# config.py is at backend/app/core/config.py
# parents[2] goes up to the project root: backend/app/core → backend/app → backend → hiresense-ai
_PROJECT_ROOT = Path(__file__).resolve().parents[2]
_ENV_FILE = _PROJECT_ROOT / ".env"

class Settings(BaseSettings):
    """Typed application settings, sourced from environment / .env."""
    GROQ_API_KEY: str
    REDIS_URL: str = "redis://localhost:6379/0"

        # Email (optional — if SMTP_HOST is absent, emails are logged to console)
    SMTP_HOST: str | None = None
    SMTP_PORT: int = 587
    SMTP_USER: str | None = None
    SMTP_PASSWORD: str | None = None
    SMTP_FROM: str = "no-reply@hiresense.ai"

    # Database
    DATABASE_URL: str

    # JWT
    SECRET_KEY: str
    ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 60

    model_config = SettingsConfigDict(
        env_file="../.env",
        env_file_encoding="utf-8",
        extra="ignore",
    )


# Singleton — created once when this module is first imported.
settings = Settings()