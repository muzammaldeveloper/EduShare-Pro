"""
main.py — FastAPI application entry-point for EduShare Pro.

Local:      uvicorn main:app --reload --port 8000
Production: Launched via Dockerfile CMD on port 7860
"""

from __future__ import annotations

import os

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from routers import admin, auth, public

# ═══════════════════════════════════════════════════════════════════════════════
# Application
# ═══════════════════════════════════════════════════════════════════════════════

app = FastAPI(
    title="EduShare Pro API",
    version="1.0.0",
    description=(
        "A frictionless REST API for college professors to manage study materials "
        "and for students to browse & download them.  "
        "Admin endpoints are JWT-protected; student endpoints are fully public."
    ),
    docs_url="/docs",
    redoc_url="/redoc",
)

# ── CORS — dynamic origin whitelist for Vercel + local dev ───────────────────
_origins = [
    "http://localhost:3000",
    "http://127.0.0.1:3000",
]

_frontend_url = os.environ.get("FRONTEND_URL", "")
if _frontend_url:
    _origins.append(_frontend_url.rstrip("/"))

app.add_middleware(
    CORSMiddleware,
    allow_origins=_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ── Register routers ─────────────────────────────────────────────────────────
app.include_router(auth.router)
app.include_router(admin.router)
app.include_router(public.router)


# ── Health-check ──────────────────────────────────────────────────────────────
@app.get("/health", tags=["Health"])
async def health_check() -> dict[str, str]:
    """Simple liveness probe."""
    return {"status": "ok", "service": "EduShare Pro API"}
