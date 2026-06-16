"""
security.py — JWT creation / verification and bcrypt password hashing.

Exposes `get_current_admin` as a FastAPI Depends() dependency that guards
admin-only endpoints.
"""

from __future__ import annotations

from datetime import datetime, timedelta, timezone
from typing import Any

from fastapi import Depends, HTTPException, status
from fastapi.security import OAuth2PasswordBearer
from jose import JWTError, jwt
from passlib.context import CryptContext

from config import get_settings

_settings = get_settings()

# ── Password hashing ─────────────────────────────────────────────────────────
pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")

# tokenUrl must match the login endpoint path for Swagger UI's "Authorize" button
oauth2_scheme = OAuth2PasswordBearer(tokenUrl="/api/v1/auth/login")


def verify_password(plain: str, hashed: str) -> bool:
    """Compare a plain-text password against its bcrypt hash."""
    return pwd_context.verify(plain, hashed)


def hash_password(plain: str) -> str:
    """Return a bcrypt hash of the given plain-text password."""
    return pwd_context.hash(plain)


# ── JWT helpers ───────────────────────────────────────────────────────────────

def create_access_token(data: dict[str, Any]) -> str:
    """Encode `data` into a signed JWT with an expiry claim."""
    payload = data.copy()
    expire = datetime.now(timezone.utc) + timedelta(
        minutes=_settings.ACCESS_TOKEN_EXPIRE_MINUTES,
    )
    payload.update({"exp": expire})
    return jwt.encode(payload, _settings.SECRET_KEY, algorithm=_settings.ALGORITHM)


def _decode_token(token: str) -> dict[str, Any]:
    """Decode and validate a JWT; raises 401 on any failure."""
    try:
        return jwt.decode(
            token,
            _settings.SECRET_KEY,
            algorithms=[_settings.ALGORITHM],
        )
    except JWTError:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Token is invalid or has expired.",
            headers={"WWW-Authenticate": "Bearer"},
        )


# ── FastAPI dependency ────────────────────────────────────────────────────────

def get_current_admin(token: str = Depends(oauth2_scheme)) -> str:
    """
    Dependency injected into admin endpoints.
    Verifies the JWT and returns the admin username.
    """
    payload = _decode_token(token)
    username: str | None = payload.get("sub")
    if username is None or username != _settings.ADMIN_USERNAME:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Could not validate admin credentials.",
            headers={"WWW-Authenticate": "Bearer"},
        )
    return username
