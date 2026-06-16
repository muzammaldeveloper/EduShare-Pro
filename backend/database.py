"""
database.py — Initialise Supabase client once at import time.

Other modules import `supabase` (the client) from here.
"""

from supabase import Client, create_client

from config import get_settings

_settings = get_settings()

# ── Supabase client (PostgREST HTTP + Storage) ───────────────────────────────
supabase: Client = create_client(
    _settings.SUPABASE_URL,
    _settings.SUPABASE_KEY,
)
