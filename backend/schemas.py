"""
schemas.py — Pydantic models for request/response validation.

Uses Literal types for category enforcement and Optional fields for partial updates.
"""

from __future__ import annotations

import uuid
from datetime import datetime
from typing import Literal, Optional

from pydantic import BaseModel, Field


# ── Category enum ─────────────────────────────────────────────────────────────

CategoryType = Literal[
    "Past Paper",
    "E-Book",
    "Notes",
    "Assignment",
    "Slides",
    "Other",
]


# ── Auth schemas ──────────────────────────────────────────────────────────────

class LoginRequest(BaseModel):
    username: str = Field(..., min_length=1, examples=["admin"])
    password: str = Field(..., min_length=1)


class TokenResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"


# ── Material schemas ─────────────────────────────────────────────────────────

class MaterialUpdate(BaseModel):
    """Partial update — all fields optional; only non-None values are written."""
    title: Optional[str] = Field(None, min_length=1, max_length=255)
    subject: Optional[str] = Field(None, min_length=1, max_length=255)
    category: Optional[CategoryType] = None


class MaterialResponse(BaseModel):
    """Full material record as returned by the API."""
    id: uuid.UUID
    title: str
    subject: str
    category: str
    file_url: str
    cloudinary_public_id: str
    download_count: int
    created_at: datetime

    model_config = {"from_attributes": True}


class DownloadCountResponse(BaseModel):
    """Returned after incrementing a download counter."""
    id: uuid.UUID
    download_count: int
