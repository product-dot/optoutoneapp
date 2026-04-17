"""JWT session tokens (email-only; no passwords). Set JWT_SECRET in production."""

from __future__ import annotations

import os
from datetime import datetime, timedelta, timezone
from typing import Any

import jwt

JWT_SECRET = os.getenv("JWT_SECRET", "dev-insecure-change-me")
JWT_ALG = "HS256"
# Sessions last 30 days; rotate by logging in again.
ACCESS_TOKEN_EXPIRE_DAYS = 30


def _utcnow() -> datetime:
    return datetime.now(timezone.utc)


def create_access_token(
    *,
    user_id: str,
    email: str,
    role: str,
    household_id: str | None,
) -> str:
    now = _utcnow()
    exp = now + timedelta(days=ACCESS_TOKEN_EXPIRE_DAYS)
    iat_ts = int(now.timestamp())
    exp_ts = int(exp.timestamp())
    payload: dict[str, Any] = {
        "sub": user_id,
        "email": email,
        "role": role,
        "hid": household_id,
        "iat": iat_ts,
        "exp": exp_ts,
    }
    return jwt.encode(payload, JWT_SECRET, algorithm=JWT_ALG)


def decode_access_token(token: str) -> dict[str, Any]:
    return jwt.decode(token, JWT_SECRET, algorithms=[JWT_ALG])
