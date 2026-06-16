"""
routers/auth.py — Admin login endpoint.

Validates credentials from environment variables (no DB user table needed).
Returns a signed JWT on success.
"""

from __future__ import annotations

from fastapi import APIRouter, HTTPException, status

from config import get_settings
from schemas import LoginRequest, TokenResponse
from security import create_access_token, hash_password, verify_password

router = APIRouter(prefix="/api/v1/auth", tags=["Authentication"])

_settings = get_settings()

# Pre-hash the admin password once at import time (avoids hashing on every request)
_ADMIN_PASSWORD_HASH: str = hash_password(_settings.ADMIN_PASSWORD)


@router.post(
    "/login",
    response_model=TokenResponse,
    summary="Admin login",
    description="Validates admin credentials and returns a JWT access token.",
)
async def login(body: LoginRequest) -> TokenResponse:
    """
    Authenticate with environment-based admin credentials.

    Returns the same generic 401 for both invalid username and invalid password
    to prevent username-enumeration attacks.
    """
    credentials_valid = (
        body.username == _settings.ADMIN_USERNAME
        and verify_password(body.password, _ADMIN_PASSWORD_HASH)
    )

    if not credentials_valid:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Incorrect username or password.",
            headers={"WWW-Authenticate": "Bearer"},
        )

    access_token = create_access_token({"sub": body.username})
    return TokenResponse(access_token=access_token)
