"""
routers/admin.py — Full CRUD endpoints for study materials (JWT-protected).

Every endpoint requires `Depends(get_current_admin)`.
File uploads go to Cloudinary (resource_type="raw"), metadata to Supabase.
"""

from __future__ import annotations

import uuid
from typing import Annotated


from fastapi import (
    APIRouter,
    Depends,
    File,
    Form,
    HTTPException,
    Response,
    UploadFile,
    status,
)

from database import supabase
from schemas import CategoryType, MaterialResponse, MaterialUpdate
from security import get_current_admin

router = APIRouter(prefix="/api/v1/admin", tags=["Admin — Materials CRUD"])

TABLE = "materials"


# ─────────────────────────────────────────────────────────────────────────────
# Helpers
# ─────────────────────────────────────────────────────────────────────────────

def _raise_on_error(response, *, detail: str = "Database operation failed") -> None:
    """Inspect a Supabase response and raise 502 if an error payload exists."""
    if hasattr(response, "error") and response.error:
        raise HTTPException(
            status_code=status.HTTP_502_BAD_GATEWAY,
            detail=f"{detail}: {response.error.message}",
        )


# ─────────────────────────────────────────────────────────────────────────────
# CREATE — POST /api/v1/admin/materials
# ─────────────────────────────────────────────────────────────────────────────

@router.post(
    "/materials",
    response_model=MaterialResponse,
    status_code=status.HTTP_201_CREATED,
    summary="Upload a new study material",
)
async def create_material(
    title: Annotated[str, Form(min_length=1, max_length=255)],
    subject: Annotated[str, Form(min_length=1, max_length=255)],
    category: Annotated[CategoryType, Form()],
    file: Annotated[
        UploadFile,
        File(description="Study material file (PDF, DOCX, PPTX, etc.)"),
    ],
    _admin: str = Depends(get_current_admin),
) -> dict:
    """
    1. Reads the uploaded file bytes.
    2. Pushes to Cloudinary under `edushare_pro/` folder.
    3. Stores file URL + public_id + metadata in Supabase.
    """
    # ── 1. Validate file ──────────────────────────────────────────────────
    file_bytes = await file.read()
    if not file_bytes:
        raise HTTPException(
            status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
            detail="Uploaded file is empty.",
        )

    # Extract extension to preserve file type in Cloudinary URL
    import os
    _, ext = os.path.splitext(file.filename or "")
    ext = ext.lower() if ext else ".pdf"

    # ── 2. Upload to Supabase Storage ─────────────────────────────────────────
    path = f"edushare_pro/{uuid.uuid4().hex[:12]}{ext}"
    try:
        supabase.storage.from_("materials").upload(
            path, 
            file_bytes, 
            file_options={"content-type": file.content_type}
        )
        secure_url = supabase.storage.from_("materials").get_public_url(path)
    except Exception as exc:
        raise HTTPException(
            status_code=status.HTTP_502_BAD_GATEWAY,
            detail=f"Supabase Storage upload failed: {exc}",
        )

    public_id = path

    # ── 3. Persist to Supabase ────────────────────────────────────────────
    row = {
        "title": title,
        "subject": subject,
        "category": category,
        "file_url": secure_url,
        "cloudinary_public_id": public_id,
        "download_count": 0,
    }

    db_resp = supabase.table(TABLE).insert(row).execute()
    _raise_on_error(db_resp, detail="Failed to insert material into database")

    if not db_resp.data:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Insert succeeded but returned no data.",
        )

    return db_resp.data[0]


# ─────────────────────────────────────────────────────────────────────────────
# READ — GET /api/v1/admin/materials
# ─────────────────────────────────────────────────────────────────────────────

@router.get(
    "/materials",
    response_model=list[MaterialResponse],
    summary="List all materials (admin view)",
)
async def list_materials(
    _admin: str = Depends(get_current_admin),
) -> list[dict]:
    """Returns every row in the materials table, newest first."""
    db_resp = (
        supabase.table(TABLE)
        .select("*")
        .order("created_at", desc=True)
        .execute()
    )
    _raise_on_error(db_resp, detail="Failed to fetch materials")
    return db_resp.data


# ─────────────────────────────────────────────────────────────────────────────
# UPDATE — PUT /api/v1/admin/materials/{id}
# ─────────────────────────────────────────────────────────────────────────────

@router.put(
    "/materials/{material_id}",
    response_model=MaterialResponse,
    summary="Update material metadata",
)
async def update_material(
    material_id: uuid.UUID,
    body: MaterialUpdate,
    _admin: str = Depends(get_current_admin),
) -> dict:
    """
    Partial update: only the fields the client sends (non-None) are written.
    File replacement is not supported — only title, subject, category.
    """
    updates = body.model_dump(exclude_none=True)

    if not updates:
        raise HTTPException(
            status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
            detail="No fields to update were provided.",
        )

    db_resp = (
        supabase.table(TABLE)
        .update(updates)
        .eq("id", str(material_id))
        .execute()
    )
    _raise_on_error(db_resp, detail="Failed to update material")

    if not db_resp.data:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Material with id '{material_id}' not found.",
        )

    return db_resp.data[0]


# ─────────────────────────────────────────────────────────────────────────────
# DELETE — DELETE /api/v1/admin/materials/{id}
# ─────────────────────────────────────────────────────────────────────────────

@router.delete(
    "/materials/{material_id}",
    status_code=status.HTTP_204_NO_CONTENT,
    response_class=Response,
    summary="Delete a material (Cloudinary + Supabase)",
)
async def delete_material(
    material_id: uuid.UUID,
    _admin: str = Depends(get_current_admin),
):
    """
    1. Fetch the record to obtain `cloudinary_public_id`.
    2. Delete the file from Cloudinary.
    3. Delete the row from Supabase.
    """
    # ── 1. Fetch ──────────────────────────────────────────────────────────
    fetch_resp = (
        supabase.table(TABLE)
        .select("cloudinary_public_id")
        .eq("id", str(material_id))
        .single()
        .execute()
    )
    _raise_on_error(fetch_resp, detail="Failed to look up material for deletion")

    if not fetch_resp.data:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Material with id '{material_id}' not found.",
        )

    public_id: str = fetch_resp.data["cloudinary_public_id"]

    # ── 2. Supabase Storage delete (best-effort) ──────────────────────────
    try:
        supabase.storage.from_("materials").remove([public_id])
    except Exception as exc:
        # Log the failure but still proceed to remove the DB row
        print(f"[WARN] Supabase storage deletion failed for '{public_id}': {exc}")

    # ── 3. Supabase delete ────────────────────────────────────────────────
    del_resp = (
        supabase.table(TABLE)
        .delete()
        .eq("id", str(material_id))
        .execute()
    )
    _raise_on_error(del_resp, detail="Failed to delete material from database")
