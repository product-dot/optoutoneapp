"""Celery tasks: SpiderFoot orchestration and MongoDB result persistence."""

from __future__ import annotations

import re
import time
from datetime import datetime, timezone
from typing import Any

from celery import Celery
import celery.utils.sysinfo as _celery_sysinfo
from pymongo.collection import Collection

# Celery's worker heartbeat calls os.getloadavg(); some macOS/sandbox setups raise OSError.
_orig_load_average = _celery_sysinfo.load_average


def _load_average_safe():
    try:
        return _orig_load_average()
    except OSError:
        return (0.0, 0.0, 0.0)


_celery_sysinfo.load_average = _load_average_safe

from config import get_settings
from database import get_sync_database
from schemas import KeywordType
from services.profile_enrichment import supplemental_for_keyword
from services.serp_broker_search import (
    enrich_broker_queries_bing,
    enrich_broker_queries_google,
    enrich_broker_queries_valueserp,
)
from services.spiderfoot_client import SpiderFootClient, module_list_for_keyword_type
from services.spiderfoot_target import normalize_spiderfoot_scan_target
from services.us_people_search_domains import iter_us_site_scoped_queries

settings = get_settings()

celery_app = Celery(
    "pi_saas",
    broker=settings.celery_broker_url,
    backend=settings.celery_result_backend,
)

celery_app.conf.update(
    task_serializer="json",
    accept_content=["json"],
    result_serializer="json",
    timezone="UTC",
    enable_utc=True,
    task_track_started=True,
    task_time_limit=3600,
)


def _utcnow() -> datetime:
    return datetime.now(timezone.utc)


def _scan_results_coll() -> Collection:
    return get_sync_database()["scan_results"]


def _location_suffix(location: str | None) -> str:
    loc = (location or "").strip()
    return f" {loc}" if loc else ""


def _queries_for_serp(
    keyword: str,
    location: str | None,
    generated_queries: list[str],
) -> list[str]:
    """Order queries for SERP: optionally US broker `site:` lines first (see config)."""
    loc_suffix = _location_suffix(location)
    us = iter_us_site_scoped_queries(keyword, loc_suffix)
    if settings.serp_us_broker_domains_only:
        return us
    if settings.serp_prioritize_us_brokers:
        us_set = set(us)
        rest = [q for q in generated_queries if q not in us_set]
        return us + rest
    return generated_queries


def _empty_structured() -> dict[str, Any]:
    return {
        "urls": [],
        "related_profiles": [],
        "breach_hits": [],
        "other_findings": [],
        "summary": {
            "url_count": 0,
            "profile_count": 0,
            "breach_signal_count": 0,
        },
    }


def _merge_serp_urls(structured: dict[str, Any], serp_broker: dict[str, Any] | None) -> None:
    if not serp_broker:
        return
    for hit in serp_broker.get("hits") or []:
        u = hit.get("url")
        if u and isinstance(u, str) and u not in structured["urls"]:
            structured["urls"].append(u)
    structured["summary"]["url_count"] = len(structured["urls"])


def _run_serp_enrichment(serp_queries: list[str], keyword: str) -> dict[str, Any] | None:
    mq = max(1, settings.serp_max_queries)
    mc = max(1, settings.serp_max_concurrency)
    if settings.valueserp_api_key:
        return enrich_broker_queries_valueserp(
            serp_queries,
            settings.valueserp_api_key,
            location=settings.valueserp_location,
            max_queries=mq,
            keyword=keyword,
            max_concurrency=mc,
        )
    if settings.google_cse_api_key and settings.google_cse_id:
        return enrich_broker_queries_google(
            serp_queries,
            settings.google_cse_api_key,
            settings.google_cse_id,
            max_queries=mq,
            keyword=keyword,
            max_concurrency=mc,
        )
    if settings.bing_search_api_key:
        return enrich_broker_queries_bing(
            serp_queries,
            settings.bing_search_api_key,
            max_queries=mq,
            keyword=keyword,
            max_concurrency=mc,
        )
    return None


def _relevant_row(keyword: str, row: list[Any]) -> bool:
    """Heuristic false-positive filter: keep rows that mention the keyword or breach-like events."""
    kw = keyword.strip().lower()
    blob = " ".join(str(x).lower() for x in row if x is not None)
    if kw and kw in blob:
        return True
    breach_hints = ("breach", "pwned", "leak", "credential", "password", "email", "account")
    if any(h in blob for h in breach_hints):
        return True
    return False


def _structure_events(keyword: str, rows: list[list[Any]]) -> dict[str, Any]:
    urls: list[str] = []
    profiles: list[str] = []
    breaches: list[str] = []
    other: list[dict[str, Any]] = []

    url_re = re.compile(r"https?://[^\s\"'<>]+", re.I)

    for row in rows:
        if not _relevant_row(keyword, row):
            continue
        flat = " ".join(str(x) for x in row if x)
        for m in url_re.findall(flat):
            if m not in urls:
                urls.append(m[:2048])
        et = str(row[1]).lower() if len(row) > 1 else ""
        val = str(row[2]) if len(row) > 2 else ""
        if "social" in et or "username" in et or "profile" in et:
            if val and val not in profiles:
                profiles.append(val[:1024])
        elif "breach" in et or "pwned" in et or "hibp" in et:
            if val and val not in breaches:
                breaches.append(val[:1024])
        else:
            other.append(
                {
                    "last_seen": row[0] if row else None,
                    "event_type": row[1] if len(row) > 1 else None,
                    "value": row[2] if len(row) > 2 else None,
                    "snippet": flat[:500],
                }
            )

    return {
        "urls": urls[:500],
        "related_profiles": profiles[:200],
        "breach_hits": breaches[:200],
        "other_findings": other[:300],
        "summary": {
            "url_count": len(urls),
            "profile_count": len(profiles),
            "breach_signal_count": len(breaches),
        },
    }


def _extract_sf_status(scanstatus_payload: Any) -> str | None:
    if isinstance(scanstatus_payload, list) and len(scanstatus_payload) > 5:
        return str(scanstatus_payload[5])
    return None


def _run_valueserp_only_scan(
    coll: Collection,
    scan_doc_id: str,
    keyword: str,
    keyword_type: str,
    generated_queries: list[str],
    location: str | None,
) -> dict[str, Any]:
    """No SpiderFoot — only SERP (ValueSERP preferred when VALUESERP_API_KEY is set)."""
    kt = KeywordType(keyword_type)
    try:
        spiderfoot_target = normalize_spiderfoot_scan_target(keyword, kt)
    except ValueError as e:
        coll.update_one(
            {"_id": scan_doc_id},
            {
                "$set": {
                    "status": "failed",
                    "error": str(e),
                    "message": "Invalid keyword",
                    "updated_at": _utcnow(),
                    "progress": 100,
                }
            },
        )
        raise

    coll.update_one(
        {"_id": scan_doc_id},
        {
            "$set": {
                "status": "running",
                "spiderfoot_target": spiderfoot_target,
                "message": "ValueSERP / broker dorks (SpiderFoot disabled)",
                "updated_at": _utcnow(),
                "progress": 10,
            }
        },
    )

    serp_queries = _queries_for_serp(keyword, location, generated_queries)
    serp_broker = _run_serp_enrichment(serp_queries, keyword)

    if not serp_broker:
        coll.update_one(
            {"_id": scan_doc_id},
            {
                "$set": {
                    "status": "failed",
                    "error": "No SERP API configured (set VALUESERP_API_KEY, or Google CSE, or Bing)",
                    "message": "SERP enrichment skipped — no API keys",
                    "updated_at": _utcnow(),
                    "progress": 100,
                }
            },
        )
        return {"scan_doc_id": scan_doc_id, "status": "failed"}

    structured = _empty_structured()
    _merge_serp_urls(structured, serp_broker)

    coll.update_one(
        {"_id": scan_doc_id},
        {
            "$set": {
                "status": "completed",
                "progress": 100,
                "message": "Scan complete (ValueSERP / SERP only)",
                "updated_at": _utcnow(),
                "result": {
                    **structured,
                    "generated_queries": generated_queries,
                    "serp_queries_used": serp_broker.get("queries_run") or [],
                    "raw_event_count": 0,
                    "spiderfoot_scan_id": None,
                    "spiderfoot_modules": None,
                    "spiderfoot_skipped": True,
                    "supplemental": {},
                    "serp_broker_search": serp_broker,
                },
            }
        },
    )

    return {"scan_doc_id": scan_doc_id, "status": "completed"}


@celery_app.task(bind=True, name="tasks.run_spiderfoot_scan")
def run_spiderfoot_scan(
    self,
    scan_doc_id: str,
    keyword: str,
    keyword_type: str,
    generated_queries: list[str],
    location: str | None = None,
) -> dict[str, Any]:
    """
    Start SpiderFoot scan, poll to completion, parse results into MongoDB; or SERP-only.
    `scan_doc_id` is our MongoDB document _id string for scan_results.
    """
    coll = _scan_results_coll()

    if settings.skip_spiderfoot:
        return _run_valueserp_only_scan(
            coll, scan_doc_id, keyword, keyword_type, generated_queries, location
        )

    sf = SpiderFootClient(settings.spiderfoot_base_url, settings.spiderfoot_api_key)

    coll.update_one(
        {"_id": scan_doc_id},
        {
            "$set": {
                "status": "running",
                "message": "SpiderFoot scan starting",
                "updated_at": _utcnow(),
                "progress": 5,
            }
        },
    )

    scan_name = f"pi_saas_{scan_doc_id[:12]}"
    try:
        kt = KeywordType(keyword_type)
        spiderfoot_target = normalize_spiderfoot_scan_target(keyword, kt)
    except ValueError as e:
        coll.update_one(
            {"_id": scan_doc_id},
            {
                "$set": {
                    "status": "failed",
                    "error": str(e),
                    "message": "Invalid target for SpiderFoot",
                    "updated_at": _utcnow(),
                    "progress": 100,
                }
            },
        )
        raise

    coll.update_one(
        {"_id": scan_doc_id},
        {"$set": {"spiderfoot_target": spiderfoot_target, "updated_at": _utcnow()}},
    )

    modules = module_list_for_keyword_type(keyword_type)
    try:
        sf_scan_id = sf.start_scan(
            scan_name=scan_name,
            target=spiderfoot_target,
            modulelist=modules,
        )
    except Exception as e:
        coll.update_one(
            {"_id": scan_doc_id},
            {
                "$set": {
                    "status": "failed",
                    "error": str(e),
                    "message": "SpiderFoot could not start scan",
                    "updated_at": _utcnow(),
                    "progress": 100,
                }
            },
        )
        raise

    coll.update_one(
        {"_id": scan_doc_id},
        {
            "$set": {
                "spiderfoot_scan_id": sf_scan_id,
                "message": f"SpiderFoot scan {sf_scan_id} running",
                "progress": 15,
                "updated_at": _utcnow(),
            }
        },
    )

    scan_timeout_s = 1800
    started_ts = time.time()
    deadline = started_ts + scan_timeout_s
    last_status = ""
    while time.time() < deadline:
        st = sf.scan_status(sf_scan_id)
        status = _extract_sf_status(st) or ""
        if not status and isinstance(st, list) and len(st) == 0:
            status = "INITIALIZING"
        elapsed_s = max(0, int(time.time() - started_ts))
        run_ratio = min(1.0, elapsed_s / scan_timeout_s)
        live_progress = min(90, 15 + int(run_ratio * 75))
        message = f"SpiderFoot status: {status or 'unknown'} (elapsed {elapsed_s // 60}m {elapsed_s % 60:02d}s)"
        if status != last_status:
            last_status = status
        coll.update_one(
            {"_id": scan_doc_id},
            {
                "$set": {
                    "message": message,
                    "updated_at": _utcnow(),
                    "progress": live_progress,
                }
            },
        )

        if status == "FINISHED":
            break
        if status == "ABORTED":
            break
        if status == "ERROR-FAILED":
            coll.update_one(
                {"_id": scan_doc_id},
                {
                    "$set": {
                        "status": "failed",
                        "error": "SpiderFoot reported ERROR-FAILED",
                        "updated_at": _utcnow(),
                        "progress": 100,
                    }
                },
            )
            return {"scan_doc_id": scan_doc_id, "status": "failed"}

        time.sleep(5)

    if time.time() >= deadline:
        coll.update_one(
            {"_id": scan_doc_id},
            {
                "$set": {
                    "status": "failed",
                    "error": "SpiderFoot scan timed out",
                    "updated_at": _utcnow(),
                    "progress": 100,
                }
            },
        )
        return {"scan_doc_id": scan_doc_id, "status": "failed"}

    raw_rows = sf.event_results(sf_scan_id, filter_fp=True)
    structured = _structure_events(keyword, raw_rows)

    kt = KeywordType(keyword_type)
    supplemental = supplemental_for_keyword(keyword, kt)
    gh = supplemental.get("github")
    if isinstance(gh, dict) and gh.get("url"):
        u = str(gh["url"])
        if u not in structured["urls"]:
            structured["urls"].insert(0, u)
        login = gh.get("login")
        if login and login not in structured["related_profiles"]:
            structured["related_profiles"].insert(0, str(login))
        structured["summary"]["url_count"] = len(structured["urls"])
        structured["summary"]["profile_count"] = len(structured["related_profiles"])

    serp_queries = _queries_for_serp(keyword, location, generated_queries)
    serp_broker = _run_serp_enrichment(serp_queries, keyword)

    _merge_serp_urls(structured, serp_broker)

    coll.update_one(
        {"_id": scan_doc_id},
        {
            "$set": {
                "status": "completed",
                "progress": 100,
                "message": "Scan complete",
                "updated_at": _utcnow(),
                "result": {
                    **structured,
                    "generated_queries": generated_queries,
                    "serp_queries_used": (serp_broker or {}).get("queries_run") or [],
                    "raw_event_count": len(raw_rows),
                    "spiderfoot_scan_id": sf_scan_id,
                    "spiderfoot_modules": modules,
                    "supplemental": supplemental,
                    "serp_broker_search": serp_broker,
                },
            }
        },
    )

    return {"scan_doc_id": scan_doc_id, "status": "completed", "spiderfoot_scan_id": sf_scan_id}
