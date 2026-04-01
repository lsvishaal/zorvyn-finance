import logging
from functools import lru_cache

from pydantic import Field
from pydantic_settings import BaseSettings, SettingsConfigDict

logger = logging.getLogger(__name__)

_DEV_SECRET = "dev-secret-change-in-production"


class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file=".env", env_file_encoding="utf-8", extra="ignore")

    # Security
    secret_key: str = Field(
        default=_DEV_SECRET,
        description="JWT signing secret — MUST be changed in production",
    )
    algorithm: str = "HS256"
    access_token_expire_minutes: int = 60

    # Database
    database_url: str = "./data/zorvyn.db"

    # CORS — comma-separated origins
    cors_origins: str = "http://localhost:3000"

    # App
    log_level: str = "INFO"
    debug: bool = False

    @property
    def cors_origins_list(self) -> list[str]:
        return [o.strip() for o in self.cors_origins.split(",") if o.strip()]


@lru_cache
def get_settings() -> Settings:
    settings = Settings()
    if settings.secret_key == _DEV_SECRET:
        logger.warning(
            "⚠️  Using default dev SECRET_KEY — set SECRET_KEY in .env before deploying to production"
        )
    return settings


settings = get_settings()
