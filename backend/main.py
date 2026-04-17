"""FastAPI application: PI removal SaaS scan API."""

from __future__ import annotations

import logging
import os
import uuid
from contextlib import asynccontextmanager
from datetime import datetime, timezone
from typing import Annotated

from fastapi import Depends, FastAPI, HTTPException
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
from services.scan_trace import keyword_public_meta, serp_result_summary, structured_summary
from services.spiderfoot_target import normalize_spiderfoot_scan_target
from routers.household import get_optional_token, router as household_router
from tasks import run_spiderfoot_scan

log = logging.getLogger("pi.scan")


def _utcnow() -> datetime:
    return datetime.now(timezone.utc)


@asynccontextmanager
async def lifespan(app: FastAPI):
    _lvl_name = os.getenv("LOG_LEVEL", "INFO").upper()
    _lvl = getattr(logging, _lvl_name, logging.INFO)
    logging.getLogger("pi.scan").setLevel(_lvl)

    settings = get_settings()
    # Log on uvicorn's logger so `docker logs pi_saas_api` always shows broker (pi.scan may have no handler).
    logging.getLogger("uvicorn.error").info(
        "api_startup celery_broker=%s result_backend=%s",
        settings.celery_broker_url,
        settings.celery_result_backend,
    )
    db = get_database()
    await db["users"].create_index("user_id")
    await db["scan_results"].create_index("task_id", unique=True, sparse=True)
    await db["scan_results"].create_index("user_id")
    # Legacy rows used task_id: null; sparse unique indexes still index null once, causing E11000 on new inserts.
    await db["scan_results"].update_many({"task_id": None}, {"$unset": {"task_id": ""}})
    await db["invitations"].create_index("token", unique=True)
    try:
        await db["users"].create_index("email", unique=True, sparse=True)
    except Exception:
        pass
    yield
    await close_motor()


app = FastAPI(
    title="PI Removal SaaS — Basic Tier API",
    version="0.1.0",
    lifespan=lifespan,
)

app.include_router(household_router)

app.add_middleware(
    CORSMiddleware,
    allow_origins=[o.strip() for o in get_settings().cors_origins if o.strip()],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/health")
async def health():
    # Lets you confirm which process handled the request (Docker vs host). Scans stay "Queued" if the
    # API enqueues to a different Redis than celery_worker (e.g. host API + docker worker).
    s = get_settings()
    return {"status": "ok", "celery_broker": s.celery_broker_url}


@app.post("/api/v1/scan", response_model=ScanCreateResponse)
async def create_scan(
    body: ScanCreateRequest,
    token_payload: Annotated[dict | None, Depends(get_optional_token)],
):
    db = get_database()
    # Authenticated dashboard: scans always belong to the JWT subject.
    if token_payload:
        user_id = token_payload["sub"]
    else:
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
    settings = get_settings()
    skip_sf = settings.skip_spiderfoot

    # Omit task_id until Celery returns an id. A sparse unique index still indexes task_id:null,
    # so storing null would allow only one pending row and break subsequent inserts (E11000).
    doc = {
        "_id": scan_id,
        "user_id": user_id,
        "status": "pending",
        "progress": 0,
        "message": "Queued",
        "keyword": body.keyword.strip(),
        "keyword_type": body.keyword_type.value,
        "location": body.location,
        "generated_queries": queries,
        "spiderfoot_scan_id": None,
        "skip_spiderfoot": skip_sf,
        "result": None,
        "error": None,
        "created_at": _utcnow(),
        "updated_at": _utcnow(),
    }
    await db["scan_results"].insert_one(doc)
    log.info(
        "scan_queued scan_id=%s user_id=%s keyword_type=%s generated_query_count=%s location_set=%s %s",
        scan_id,
        user_id,
        body.keyword_type.value,
        len(queries),
        bool((body.location or "").strip()),
        keyword_public_meta(body.keyword),
    )

    try:
        async_result = run_spiderfoot_scan.delay(
            scan_id,
            body.keyword.strip(),
            body.keyword_type.value,
            queries,
            body.location,
            skip_sf,
        )
    except Exception as e:
        log.exception("celery_enqueue_failed scan_id=%s", scan_id)
        await db["scan_results"].update_one(
            {"_id": scan_id},
            {
                "$set": {
                    "status": "failed",
                    "error": f"Celery enqueue failed: {e!s}",
                    "message": "Queue error",
                    "updated_at": _utcnow(),
                    "progress": 100,
                }
            },
        )
        raise HTTPException(status_code=503, detail="Scan queue unavailable") from e

    ur = await db["scan_results"].update_one(
        {"_id": scan_id},
        {"$set": {"task_id": async_result.id, "updated_at": _utcnow()}},
    )
    log.info(
        "scan_task_bound scan_id=%s celery_task_id=%s task_id_field_modified=%s",
        scan_id,
        async_result.id,
        ur.modified_count,
    )

    return ScanCreateResponse(
        task_id=async_result.id,
        scan_id=scan_id,
        user_id=user_id,
        generated_queries=queries,
    )


@app.get("/api/v1/scan/{task_id}/status", response_model=ScanStatusResponse)
async def get_scan_status(
    task_id: str,
    token_payload: Annotated[dict | None, Depends(get_optional_token)],
):
    db = get_database()
    doc = await db["scan_results"].find_one({"task_id": task_id})
    if not doc:
        log.warning("scan_status_404 task_id=%s", task_id)
        raise HTTPException(status_code=404, detail="Unknown task_id")
    if token_payload and doc.get("user_id") != token_payload["sub"]:
        raise HTTPException(status_code=403, detail="Not your scan")
    partial = None
    if doc.get("status") in ("pending", "running") and isinstance(doc.get("result"), dict):
        partial = doc.get("result")
    if log.isEnabledFor(logging.DEBUG):
        pr = partial if isinstance(partial, dict) else {}
        serp = pr.get("serp_broker_search") if isinstance(pr, dict) else None
        log.debug(
            "scan_status_poll task_id=%s scan_id=%s status=%s progress=%s partial=%s %s %s",
            task_id,
            str(doc.get("_id")),
            doc.get("status"),
            doc.get("progress"),
            isinstance(partial, dict),
            structured_summary(pr) if isinstance(pr, dict) else {},
            serp_result_summary(serp) if isinstance(serp, dict) else {"serp_present": False},
        )
    return ScanStatusResponse(
        task_id=doc["task_id"],
        scan_id=str(doc["_id"]),
        user_id=doc["user_id"],
        status=doc["status"],
        progress=int(doc.get("progress") or 0),
        message=doc.get("message"),
        spiderfoot_scan_id=doc.get("spiderfoot_scan_id"),
        spiderfoot_target=doc.get("spiderfoot_target"),
        skip_spiderfoot=doc.get("skip_spiderfoot"),
        keyword=doc.get("keyword", ""),
        updated_at=doc.get("updated_at"),
        started_at=doc.get("created_at"),
        partial_result=partial,
    )


@app.get("/api/v1/scan/{task_id}/results", response_model=ScanResultsResponse)
async def get_scan_results(
    task_id: str,
    token_payload: Annotated[dict | None, Depends(get_optional_token)],
):
    db = get_database()
    doc = await db["scan_results"].find_one({"task_id": task_id})
    if not doc:
        log.warning("scan_results_404 task_id=%s", task_id)
        raise HTTPException(status_code=404, detail="Unknown task_id")
    if token_payload and doc.get("user_id") != token_payload["sub"]:
        raise HTTPException(status_code=403, detail="Not your scan")
    if doc["status"] not in ("completed", "failed"):
        log.debug(
            "scan_results_409_not_ready task_id=%s scan_id=%s status=%s",
            task_id,
            str(doc.get("_id")),
            doc.get("status"),
        )
        raise HTTPException(status_code=409, detail="Scan not finished yet")
    res = doc.get("result")
    serp = res.get("serp_broker_search") if isinstance(res, dict) else None
    log.info(
        "scan_results_served task_id=%s scan_id=%s status=%s error_set=%s %s %s",
        task_id,
        str(doc.get("_id")),
        doc.get("status"),
        bool(doc.get("error")),
        structured_summary(res) if isinstance(res, dict) else {},
        serp_result_summary(serp if isinstance(serp, dict) else None),
    )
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
