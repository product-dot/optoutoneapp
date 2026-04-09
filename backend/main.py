"""FastAPI application: PI removal SaaS scan API."""

from __future__ import annotations

import uuid
from contextlib import asynccontextmanager
from datetime import datetime, timezone

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware

from config import get_settings
from database import close_motor, get_database
from schemas import (
    KeywordType,
    ScanCreateRequest,
    ScanCreateResponse,
    ScanResultsResponse,
    ScanStatusResponse,
)
from services.query_generator import build_inteltechniques_queries
from services.spiderfoot_target import normalize_spiderfoot_scan_target
from tasks import run_spiderfoot_scan


def _utcnow() -> datetime:
    return datetime.now(timezone.utc)


@asynccontextmanager
async def lifespan(app: FastAPI):
    settings = get_settings()
    db = get_database()
    await db["users"].create_index("user_id")
    await db["scan_results"].create_index("task_id", unique=True, sparse=True)
    await db["scan_results"].create_index("user_id")
    yield
    await close_motor()


app = FastAPI(
    title="PI Removal SaaS — Basic Tier API",
    version="0.1.0",
    lifespan=lifespan,
)

settings = get_settings()
app.add_middleware(
    CORSMiddleware,
    allow_origins=[o.strip() for o in settings.cors_origins if o.strip()],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/health")
async def health():
    return {"status": "ok"}


@app.post("/api/v1/scan", response_model=ScanCreateResponse)
async def create_scan(body: ScanCreateRequest):
    db = get_database()
    user_id = body.user_id or str(uuid.uuid4())

    await db["users"].update_one(
        {"user_id": user_id},
        {"$setOnInsert": {"user_id": user_id, "created_at": _utcnow()}, "$set": {"updated_at": _utcnow()}},
        upsert=True,
    )

    try:
        normalize_spiderfoot_scan_target(body.keyword.strip(), body.keyword_type)
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e)) from e

    queries = build_inteltechniques_queries(body.keyword, body.keyword_type, body.location)
    scan_id = str(uuid.uuid4())

    doc = {
        "_id": scan_id,
        "task_id": None,
        "user_id": user_id,
        "status": "pending",
        "progress": 0,
        "message": "Queued",
        "keyword": body.keyword.strip(),
        "keyword_type": body.keyword_type.value,
        "location": body.location,
        "generated_queries": queries,
        "spiderfoot_scan_id": None,
        "result": None,
        "error": None,
        "created_at": _utcnow(),
        "updated_at": _utcnow(),
    }
    await db["scan_results"].insert_one(doc)

    async_result = run_spiderfoot_scan.delay(
        scan_id,
        body.keyword.strip(),
        body.keyword_type.value,
        queries,
        body.location,
    )
    await db["scan_results"].update_one(
        {"_id": scan_id},
        {"$set": {"task_id": async_result.id, "updated_at": _utcnow()}},
    )

    return ScanCreateResponse(
        task_id=async_result.id,
        scan_id=scan_id,
        user_id=user_id,
        generated_queries=queries,
    )


@app.get("/api/v1/scan/{task_id}/status", response_model=ScanStatusResponse)
async def get_scan_status(task_id: str):
    db = get_database()
    doc = await db["scan_results"].find_one({"task_id": task_id})
    if not doc:
        raise HTTPException(status_code=404, detail="Unknown task_id")
    return ScanStatusResponse(
        task_id=doc["task_id"],
        scan_id=str(doc["_id"]),
        user_id=doc["user_id"],
        status=doc["status"],
        progress=int(doc.get("progress") or 0),
        message=doc.get("message"),
        spiderfoot_scan_id=doc.get("spiderfoot_scan_id"),
        spiderfoot_target=doc.get("spiderfoot_target"),
        keyword=doc.get("keyword", ""),
        updated_at=doc.get("updated_at"),
        started_at=doc.get("created_at"),
    )


@app.get("/api/v1/scan/{task_id}/results", response_model=ScanResultsResponse)
async def get_scan_results(task_id: str):
    db = get_database()
    doc = await db["scan_results"].find_one({"task_id": task_id})
    if not doc:
        raise HTTPException(status_code=404, detail="Unknown task_id")
    if doc["status"] not in ("completed", "failed"):
        raise HTTPException(status_code=409, detail="Scan not finished yet")
    return ScanResultsResponse(
        task_id=doc["task_id"],
        scan_id=str(doc["_id"]),
        status=doc["status"],
        result=doc.get("result"),
        error=doc.get("error"),
    )


@app.get("/api/v1/keyword-types")
async def keyword_types():
    return {"types": [t.value for t in KeywordType]}
