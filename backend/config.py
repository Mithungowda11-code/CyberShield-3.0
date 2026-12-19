

```python
from datetime import timedelta
import os
from pathlib import Path
from dotenv import load_dotenv

BASE_DIR = Path(__file__).resolve().parent
load_dotenv(BASE_DIR / ".env")


def _parse_bool(value: str | None, default: bool = False) -> bool:
    if value is None:
        return default
    return value.strip().lower() in {"1", "true", "yes", "on"}


def _parse_origins(raw: str | None) -> list[str]:
    if not raw:
        return ["http://localhost:3000", "http://127.0.0.1:3000"]
    return [origin.strip() for origin in raw.split(",") if origin.strip()]


class Config:
    FLASK_ENV = os.environ.get("FLASK_ENV", "development")
    DEBUG = _parse_bool(
        os.environ.get("FLASK_DEBUG"),
        default=(FLASK_ENV == "development")
    )

    SECRET_KEY = os.environ.get("SECRET_KEY") or "cybershield-dev-only-change-in-env"

    database_url = os.environ.get(
        "DATABASE_URL",
        "sqlite:///cybershield.db"
    )

    # Configure PostgreSQL driver
    if database_url.startswith("postgres://"):
        database_url = database_url.replace(
            "postgres://",
            "postgresql+psycopg2://",
            1
        )
    elif database_url.startswith("postgresql://"):
        database_url = database_url.replace(
            "postgresql://",
            "postgresql+psycopg2://",
            1
        )

    SQLALCHEMY_DATABASE_URI = database_url
    SQLALCHEMY_TRACK_MODIFICATIONS = False

    CORS_ORIGINS = _parse_origins(
        os.environ.get("CORS_ORIGINS")
    )

    SESSION_COOKIE_NAME = "cybershield_session"
    SESSION_COOKIE_HTTPONLY = True
    SESSION_COOKIE_SAMESITE = os.environ.get(
        "SESSION_COOKIE_SAMESITE",
        "Lax"
    )
    SESSION_COOKIE_SECURE = _parse_bool(
        os.environ.get("SESSION_COOKIE_SECURE"),
        default=False
    )

    PERMANENT_SESSION_LIFETIME = timedelta(days=14)

    MAX_CONTENT_LENGTH = 2 * 1024 * 1024
