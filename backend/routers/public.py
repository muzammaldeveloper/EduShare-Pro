"""
routers/public.py — Public (unauthenticated) endpoints for students.

- GET  /api/v1/materials              → Browse/search/filter materials
- PATCH /api/v1/materials/{id}/download → Atomically increment download_count
"""

from __future__ import annotations

import uuid

from fastapi import APIRouter, HTTPException, Query, status

from database import supabase
from schemas import DownloadCountResponse, MaterialResponse

router = APIRouter(prefix="/api/v1", tags=["Public — Student Access"])

TABLE = "materials"


def _raise_on_error(response, *, detail: str = "Database operation failed") -> None:
    if hasattr(response, "error") and response.error:
        raise HTTPException(
            status_code=status.HTTP_502_BAD_GATEWAY,
            detail=f"{detail}: {response.error.message}",
        )


# ─────────────────────────────────────────────────────────────────────────────
# GET /api/v1/materials — Public browse with optional filters
# ─────────────────────────────────────────────────────────────────────────────

@router.get(
    "/materials",
    response_model=list[MaterialResponse],
    summary="Browse all study materials (public)",
)
async def get_materials(
    subject: str | None = Query(None, description="Exact-match filter by subject"),
    category: str | None = Query(None, description="Exact-match filter by category"),
    search: str | None = Query(None, description="Case-insensitive title search"),
) -> list[dict]:
    """
    Returns all materials ordered newest-first.
    Supports optional query-parameter filters that can be combined:
    - `?subject=Physics`
    - `?category=Past Paper`
    - `?search=midterm`
    """
    query = supabase.table(TABLE).select("*").order("created_at", desc=True)

    if subject:
        query = query.eq("subject", subject)
    if category:
        query = query.eq("category", category)
    if search:
        query = query.ilike("title", f"%{search}%")

    db_resp = query.execute()
    _raise_on_error(db_resp, detail="Failed to fetch materials")
    return db_resp.data


# ─────────────────────────────────────────────────────────────────────────────
# PATCH /api/v1/materials/{id}/download — Increment download counter
# ─────────────────────────────────────────────────────────────────────────────

@router.patch(
    "/materials/{material_id}/download",
    response_model=DownloadCountResponse,
    summary="Increment download counter",
)
async def increment_download(material_id: uuid.UUID) -> dict:
    """
    Atomically increments `download_count` using a Supabase RPC function.

    The following SQL function **must** exist in your Supabase project:

    ```sql
    CREATE OR REPLACE FUNCTION increment_download_count(row_id UUID)
    RETURNS void
    LANGUAGE sql
    AS $$
      UPDATE materials
         SET download_count = download_count + 1
       WHERE id = row_id;
    $$;
    ```
    """
    # ── Call the RPC ──────────────────────────────────────────────────────
    try:
        supabase.rpc(
            "increment_download_count",
            {"row_id": str(material_id)},
        ).execute()
    except Exception as exc:
        raise HTTPException(
            status_code=status.HTTP_502_BAD_GATEWAY,
            detail=f"RPC increment_download_count failed: {exc}",
        )

    # ── Fetch updated count ───────────────────────────────────────────────
    fetch_resp = (
        supabase.table(TABLE)
        .select("id, download_count")
        .eq("id", str(material_id))
        .single()
        .execute()
    )
    _raise_on_error(fetch_resp, detail="Failed to fetch updated download count")

    if not fetch_resp.data:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Material with id '{material_id}' not found.",
        )

    return fetch_resp.data
