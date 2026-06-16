"""
config.py — Centralised application settings via Pydantic BaseSettings.

All values are read from a `.env` file (or real environment variables).
The Settings instance is cached with @lru_cache so it's created only once.
"""

from functools import lru_cache

from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    """Typed, validated environment configuration."""

    # ── Supabase ──────────────────────────────────────────────────────────────
    SUPABASE_URL: str
    SUPABASE_KEY: str  # service-role key for unrestricted server-side access

    # ── JWT / Security ────────────────────────────────────────────────────────
    SECRET_KEY: str  # generate with: python -c "import secrets; print(secrets.token_hex(32))"
    ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 60

    # ── Admin credentials (env-based, no DB lookup) ───────────────────────────
    ADMIN_USERNAME: str = "admin"
    ADMIN_PASSWORD: str  # plain-text in .env → hashed at runtime via passlib

    # ── Deployment ────────────────────────────────────────────────────────────
    FRONTEND_URL: str = "http://localhost:3000"  # Vercel domain in production

    model_config = SettingsConfigDict(
        env_file=".env",
        env_file_encoding="utf-8",
        extra="ignore",
    )


@lru_cache
def get_settings() -> Settings:
    """Return a cached singleton Settings instance."""
    return Settings()  # type: ignore[call-arg]
