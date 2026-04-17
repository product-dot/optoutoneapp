"""Celery tasks: SpiderFoot orchestration and MongoDB result persistence."""

from __future__ import annotations

import logging
import os
import re
import time
from datetime import datetime, timezone
from typing import Any

import httpx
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
from services.scan_trace import (
    keyword_public_meta,
    missing_serp_enrichment_document,
    serp_result_summary,
    structured_summary,
)
from services.serp_broker_search import (
    enrich_broker_queries_bing,
    enrich_broker_queries_google,
    enrich_broker_queries_serper,
)
from services.spiderfoot_client import SpiderFootClient, module_list_for_keyword_type
from services.spiderfoot_target import normalize_spiderfoot_scan_target
from services.us_people_search_domains import iter_us_site_scoped_queries

_cfg = get_settings

log = logging.getLogger("pi.scan")
_scan_log_level = getattr(logging, os.getenv("LOG_LEVEL", "INFO").upper(), logging.INFO)
log.setLevel(_scan_log_level)

celery_app = Celery(
    "pi_saas",
    broker=_cfg().celery_broker_url,
    backend=_cfg().celery_result_backend,
)

celery_app.conf.update(
    task_serializer="json",
    accept_content=["json"],
    result_serializer="json",
    timezone="UTC",
    enable_utc=True,
    task_track_started=True,
    task_time_limit=3600,
    broker_connection_retry_on_startup=True,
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
    cfg = _cfg()
    loc_suffix = _location_suffix(location)
    us = iter_us_site_scoped_queries(keyword, loc_suffix)
    if cfg.serp_us_broker_domains_only:
        return us
    if cfg.serp_prioritize_us_brokers:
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


def _serp_configured() -> bool:
    """True if any broker SERP provider has credentials."""
    cfg = _cfg()
    return bool(
        cfg.serper_api_key
        or (cfg.google_cse_api_key and cfg.google_cse_id)
        or cfg.bing_search_api_key
    )


def _spiderfoot_unreachable(exc: BaseException) -> bool:
    """True when httpx cannot open TCP to SpiderFoot (nothing on :5001, etc.)."""
    if isinstance(exc, (httpx.ConnectError, httpx.ConnectTimeout)):
        return True
    s = str(exc).lower()
    return (
        "connection refused" in s
        or "errno 61" in s
        or "errno 111" in s
        or "name or service not known" in s
        or "failed to establish" in s
    )


def _run_serp_enrichment(serp_queries: list[str], keyword: str) -> dict[str, Any] | None:
    cfg = _cfg()
    mq = max(1, cfg.serp_max_queries)
    mc = max(1, cfg.serp_max_concurrency)
    log.info(
        "serp_enrichment_start serp_query_candidates=%s max_queries=%s max_concurrency=%s serper_configured=%s google_cse=%s bing=%s %s",
        len(serp_queries),
        mq,
        mc,
        bool(cfg.serper_api_key),
        bool(cfg.google_cse_api_key and cfg.google_cse_id),
        bool(cfg.bing_search_api_key),
        keyword_public_meta(keyword),
    )
    if cfg.serper_api_key:
        out = enrich_broker_queries_serper(
            serp_queries,
            cfg.serper_api_key,
            location=cfg.serper_location,
            max_queries=mq,
            keyword=keyword,
            max_concurrency=mc,
        )
        log.info("serp_enrichment_done %s", serp_result_summary(out))
        return out
    if cfg.google_cse_api_key and cfg.google_cse_id:
        out = enrich_broker_queries_google(
            serp_queries,
            cfg.google_cse_api_key,
            cfg.google_cse_id,
            max_queries=mq,
            keyword=keyword,
            max_concurrency=mc,
        )
        log.info("serp_enrichment_done %s", serp_result_summary(out))
        return out
    if cfg.bing_search_api_key:
        out = enrich_broker_queries_bing(
            serp_queries,
            cfg.bing_search_api_key,
            max_queries=mq,
            keyword=keyword,
            max_concurrency=mc,
        )
        log.info("serp_enrichment_done %s", serp_result_summary(out))
        return out
    log.warning("serp_enrichment_skip no_serp_provider_configured")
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


def _preview_urls_from_sf_rows(rows: list[Any], *, max_rows: int = 800, max_urls: int = 200) -> list[str]:
    """
    Lightweight URL extraction for live previews while SpiderFoot is still running.
    Intentionally less strict than `_structure_events` so the UI can show progress.
    """
    if not isinstance(rows, list) or not rows:
        return []
    url_re = re.compile(r"https?://[^\s\"'<>]+", re.I)
    urls: list[str] = []
    tail = rows[-max_rows:] if len(rows) > max_rows else rows
    for row in tail:
        if not isinstance(row, (list, tuple)):
            continue
        flat = " ".join(str(x) for x in row if x)
        for m in url_re.findall(flat):
            if m not in urls:
                urls.append(m[:2048])
            if len(urls) >= max_urls:
                return urls
    return urls


def _merge_live_preview_result(
    *,
    existing: dict[str, Any] | None,
    keyword: str,
    generated_queries: list[str],
    sf_scan_id: str | None,
    raw_rows: list[Any],
) -> dict[str, Any]:
    base = dict(existing) if isinstance(existing, dict) else {}
    structured = _empty_structured()
    urls = _preview_urls_from_sf_rows(raw_rows)
    structured["urls"] = urls
    structured["summary"]["url_count"] = len(urls)

    merged: dict[str, Any] = {
        **structured,
        "generated_queries": generated_queries,
        "serp_queries_used": base.get("serp_queries_used") or [],
        "raw_event_count": len(raw_rows) if isinstance(raw_rows, list) else 0,
        "spiderfoot_scan_id": sf_scan_id,
        "spiderfoot_modules": base.get("spiderfoot_modules"),
        "supplemental": base.get("supplemental") or {},
        "serp_broker_search": base.get("serp_broker_search"),
        "live_preview": {
            "keyword": keyword,
            "spiderfoot_scan_id": sf_scan_id,
            "preview_note": "Live preview while scan is running (URLs are not final until completion).",
        },
    }
    return merged


def _extract_sf_status(scanstatus_payload: Any) -> str | None:
    if isinstance(scanstatus_payload, list) and len(scanstatus_payload) > 5:
        return str(scanstatus_payload[5])
    return None


def _run_serp_only_scan(
    coll: Collection,
    scan_doc_id: str,
    keyword: str,
    keyword_type: str,
    generated_queries: list[str],
    location: str | None,
) -> dict[str, Any]:
    """No SpiderFoot — only SERP (Serper preferred when SERPER_API_KEY is set)."""
    kt = KeywordType(keyword_type)
    try:
        spiderfoot_target = normalize_spiderfoot_scan_target(keyword, kt)
    except ValueError as e:
        log.warning(
            "serp_only_scan_invalid_keyword scan_id=%s err=%s %s",
            scan_doc_id,
            str(e),
            keyword_public_meta(keyword),
        )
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
                "message": "Serper / US broker dorks",
                "updated_at": _utcnow(),
                "progress": 10,
            }
        },
    )
    log.info(
        "serp_only_scan_running scan_id=%s keyword_type=%s %s",
        scan_doc_id,
        keyword_type,
        keyword_public_meta(keyword),
    )

    serp_queries = _queries_for_serp(keyword, location, generated_queries)
    serp_broker = _run_serp_enrichment(serp_queries, keyword)

    if not serp_broker:
        log.error(
            "serp_only_scan_no_provider scan_id=%s (worker missing SERP credentials)",
            scan_doc_id,
        )
        coll.update_one(
            {"_id": scan_doc_id},
            {
                "$set": {
                    "status": "failed",
                    "error": "No SERP API configured (set SERPER_API_KEY or VALUESERP_API_KEY, or Google CSE, or Bing)",
                    "message": "SERP enrichment skipped — no API keys",
                    "updated_at": _utcnow(),
                    "progress": 100,
                }
            },
        )
        return {"scan_doc_id": scan_doc_id, "status": "failed"}

    structured = _empty_structured()
    _merge_serp_urls(structured, serp_broker)

    ur = coll.update_one(
        {"_id": scan_doc_id},
        {
            "$set": {
                "status": "completed",
                "progress": 100,
                "message": "Scan complete (Serper / US broker dorks)",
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
    errs = serp_broker.get("errors") or []
    if isinstance(errs, list) and errs:
        log.warning(
            "serp_only_scan_serp_errors scan_id=%s error_lines=%s",
            scan_doc_id,
            len(errs),
        )
        log.debug("serp_only_scan_serp_first_error scan_id=%s %s", scan_doc_id, str(errs[0])[:800])
    log.info(
        "serp_only_scan_persisted scan_id=%s mongo_matched=%s mongo_modified=%s %s %s",
        scan_doc_id,
        ur.matched_count,
        ur.modified_count,
        structured_summary(structured),
        serp_result_summary(serp_broker),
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
    skip_spiderfoot: bool = False,
) -> dict[str, Any]:
    """
    Start SpiderFoot scan, poll to completion, parse results into MongoDB; or SERP-only.
    `scan_doc_id` is our MongoDB document _id string for scan_results.

    skip_spiderfoot is passed from the API at queue time (authoritative). That avoids a
    second Celery worker on the host (wrong env) running SpiderFoot when the user chose SERP-only.
    """
    coll = _scan_results_coll()
    cfg = _cfg()
    log.info(
        "celery_task_start scan_id=%s keyword_type=%s skip_spiderfoot_arg=%s skip_spiderfoot_env=%s "
        "serp_configured=%s generated_query_count=%s location_set=%s %s",
        scan_doc_id,
        keyword_type,
        skip_spiderfoot,
        cfg.skip_spiderfoot,
        _serp_configured(),
        len(generated_queries),
        bool((location or "").strip()),
        keyword_public_meta(keyword),
    )

    if skip_spiderfoot:
        return _run_serp_only_scan(
            coll, scan_doc_id, keyword, keyword_type, generated_queries, location
        )

    sf = SpiderFootClient(cfg.spiderfoot_base_url, cfg.spiderfoot_api_key)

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
        log.warning(
            "spiderfoot_scan_invalid_target scan_id=%s err=%s %s",
            scan_doc_id,
            str(e),
            keyword_public_meta(keyword),
        )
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
        # SpiderFoot is optional for many deployments; Serper/SERP runs in-process.
        if _spiderfoot_unreachable(e) and _serp_configured():
            log.warning(
                "spiderfoot_unreachable_fallback_serp scan_id=%s base_url=%s err=%s",
                scan_doc_id,
                cfg.spiderfoot_base_url,
                str(e)[:500],
            )
            coll.update_one(
                {"_id": scan_doc_id},
                {
                    "$set": {
                        "message": "SpiderFoot unavailable; continuing with SERP only (Serper/CSE/Bing)",
                        "updated_at": _utcnow(),
                    }
                },
            )
            return _run_serp_only_scan(
                coll, scan_doc_id, keyword, keyword_type, generated_queries, location
            )
        if _spiderfoot_unreachable(e) and not _serp_configured():
            log.error(
                "spiderfoot_unreachable_no_serp scan_id=%s base_url=%s err=%s",
                scan_doc_id,
                cfg.spiderfoot_base_url,
                str(e)[:500],
            )
            hint = (
                f"SpiderFoot not reachable at {cfg.spiderfoot_base_url}. "
                "Start it: `docker compose up -d` (see README), or set SKIP_SPIDERFOOT=true "
                "and add SERPER_API_KEY or VALUESERP_API_KEY (or Google CSE / Bing) in backend/.env."
            )
            coll.update_one(
                {"_id": scan_doc_id},
                {
                    "$set": {
                        "status": "failed",
                        "error": hint,
                        "message": "SpiderFoot could not start scan",
                        "updated_at": _utcnow(),
                        "progress": 100,
                    }
                },
            )
            return {"scan_doc_id": scan_doc_id, "status": "failed"}
        log.exception(
            "spiderfoot_start_scan_failed scan_id=%s scan_name=%s",
            scan_doc_id,
            scan_name,
        )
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
    _mod_list = [p for p in str(modules or "").split(",") if str(p).strip()]
    log.info(
        "spiderfoot_scan_started scan_id=%s sf_scan_id=%s spiderfoot_module_tokens=%s",
        scan_doc_id,
        sf_scan_id,
        len(_mod_list),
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

        # Live preview for the dashboard while SpiderFoot is still collecting events.
        # This is best-effort: failures here should not abort the scan.
        try:
            raw_preview = sf.event_results(sf_scan_id, filter_fp=True)
            existing_doc = coll.find_one({"_id": scan_doc_id}, projection={"result": 1}) or {}
            preview_result = _merge_live_preview_result(
                existing=existing_doc.get("result") if isinstance(existing_doc.get("result"), dict) else None,
                keyword=keyword,
                generated_queries=generated_queries,
                sf_scan_id=sf_scan_id,
                raw_rows=raw_preview if isinstance(raw_preview, list) else [],
            )
            pur = coll.update_one(
                {"_id": scan_doc_id},
                {"$set": {"result": preview_result, "updated_at": _utcnow()}},
            )
            _pv_urls = preview_result.get("urls") if isinstance(preview_result, dict) else []
            _pv_n = len(_pv_urls) if isinstance(_pv_urls, list) else 0
            log.debug(
                "scan_live_preview_persisted scan_id=%s sf_scan_id=%s sf_status=%s preview_url_count=%s "
                "mongo_modified=%s",
                scan_doc_id,
                sf_scan_id,
                status,
                _pv_n,
                pur.modified_count,
            )
        except Exception:
            # ignore preview failures (SpiderFoot can transiently error while scan warms up)
            log.debug(
                "scan_live_preview_failed scan_id=%s sf_scan_id=%s",
                scan_doc_id,
                sf_scan_id,
                exc_info=True,
            )

        if status == "FINISHED":
            log.info(
                "spiderfoot_scan_finished scan_id=%s sf_scan_id=%s elapsed_s=%s",
                scan_doc_id,
                sf_scan_id,
                int(time.time() - started_ts),
            )
            break
        if status == "ABORTED":
            log.warning(
                "spiderfoot_scan_aborted scan_id=%s sf_scan_id=%s",
                scan_doc_id,
                sf_scan_id,
            )
            break
        if status == "ERROR-FAILED":
            log.error("spiderfoot_scan_error_failed scan_id=%s sf_scan_id=%s", scan_doc_id, sf_scan_id)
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
        log.error(
            "spiderfoot_scan_timeout scan_id=%s sf_scan_id=%s timeout_s=%s",
            scan_doc_id,
            sf_scan_id,
            scan_timeout_s,
        )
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
    log.info(
        "spiderfoot_events_merged scan_id=%s sf_scan_id=%s raw_event_rows=%s %s",
        scan_doc_id,
        sf_scan_id,
        len(raw_rows) if isinstance(raw_rows, list) else 0,
        structured_summary(structured),
    )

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
    log.info(
        "spiderfoot_post_serp_queries scan_id=%s serp_query_count=%s",
        scan_doc_id,
        len(serp_queries),
    )
    serp_broker = _run_serp_enrichment(serp_queries, keyword)
    if serp_broker is None:
        log.error(
            "spiderfoot_scan_serp_skipped_no_provider scan_id=%s (worker env missing SERP keys)",
            scan_doc_id,
        )
        serp_broker = missing_serp_enrichment_document()

    _merge_serp_urls(structured, serp_broker)
    log.info(
        "spiderfoot_post_serp_merge scan_id=%s %s %s",
        scan_doc_id,
        structured_summary(structured),
        serp_result_summary(serp_broker) if isinstance(serp_broker, dict) else {"serp_present": False},
    )

    ur = coll.update_one(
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
    log.info(
        "scan_completed_persisted scan_id=%s sf_scan_id=%s mongo_matched=%s mongo_modified=%s %s %s",
        scan_doc_id,
        sf_scan_id,
        ur.matched_count,
        ur.modified_count,
        structured_summary(structured),
        serp_result_summary(serp_broker) if isinstance(serp_broker, dict) else {"serp_present": False},
    )

    return {"scan_doc_id": scan_doc_id, "status": "completed", "spiderfoot_scan_id": sf_scan_id}
