"""Pydantic models for API payloads and responses."""

from datetime import datetime
from enum import Enum
from typing import Any

from pydantic import BaseModel, Field


class KeywordType(str, Enum):
    name = "name"
    email = "email"
    phone = "phone"
    username = "username"
    address = "address"


class ScanCreateRequest(BaseModel):
    keyword: str = Field(
        ...,
        min_length=1,
        description="Primary search term (name, email, phone, username, or street address)",
    )
    keyword_type: KeywordType = Field(..., description="How SpiderFoot should interpret the target")
    location: str | None = Field(None, description="City/region for context queries")
    user_id: str | None = Field(None, description="Existing user id; a new one is created if omitted")


class ScanCreateResponse(BaseModel):
    task_id: str
    scan_id: str
    user_id: str
    generated_queries: list[str]


class ScanStatusResponse(BaseModel):
    task_id: str
    scan_id: str
    user_id: str
    status: str
    progress: int = Field(0, ge=0, le=100)
    message: str | None = None
    spiderfoot_scan_id: str | None = None
    spiderfoot_target: str | None = None
    # Snapshot from API at queue time — SERP-only runs even if a different worker has SKIP_SPIDERFOOT=false in env.
    skip_spiderfoot: bool | None = None
    keyword: str
    updated_at: datetime | None = None
    started_at: datetime | None = None
    # Optional live preview while scan is running (SpiderFoot partial + any SERP fields already stored).
    partial_result: dict[str, Any] | None = None


class ScanResultsResponse(BaseModel):
    task_id: str
    scan_id: str
    status: str
    result: dict[str, Any] | None = None
    error: str | None = None
