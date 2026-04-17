"""Privacy-safe scan pipeline logging (API + worker). Logger: `pi.scan`."""

from __future__ import annotations

import logging
from typing import Any

log = logging.getLogger("pi.scan")


def keyword_public_meta(keyword: str) -> dict[str, Any]:
    """Do not log raw keywords (PII); only coarse shape for debugging."""
    s = keyword.strip()
    return {
        "keyword_char_len": len(s),
        "keyword_word_count": len(s.split()) if s else 0,
    }


def serp_result_summary(serp: dict[str, Any] | None) -> dict[str, Any]:
    """Counts and engine for logs / Mongo debugging."""
    if not serp or not isinstance(serp, dict):
        return {"serp_present": False}
    rel = serp.get("relevance") if isinstance(serp.get("relevance"), dict) else {}
    errs = serp.get("errors") or []
    return {
        "serp_present": True,
        "serp_engine": serp.get("engine"),
        "serp_queries_run": len(serp.get("queries_run") or []),
        "serp_hits_final": len(serp.get("hits") or []),
        "serp_hits_raw": serp.get("hits_raw_count"),
        "serp_dropped_irrelevant": rel.get("dropped_irrelevant"),
        "serp_dropped_duplicate": rel.get("dropped_duplicate"),
        "serp_irrelevant_sample_len": len(serp.get("hits_irrelevant") or [])
        if isinstance(serp.get("hits_irrelevant"), list)
        else 0,
        "serp_error_count": len(errs) if isinstance(errs, list) else 0,
    }


def missing_serp_enrichment_document() -> dict[str, Any]:
    """
    Persist when the worker has no Serper/CSE/Bing credentials so the API/UI never
    store serp_broker_search=null (the dashboard treats null like missing metadata).
    """
    return {
        "engine": "none",
        "queries_run": [],
        "hits": [],
        "hits_irrelevant": [],
        "hits_raw_count": 0,
        "relevance": {
            "dropped_irrelevant": 0,
            "dropped_duplicate": 0,
            "hits_kept": 0,
        },
        "errors": [
            "no_serp_provider: set SERPER_API_KEY (or VALUESERP_API_KEY with a Serper.dev key), "
            "or GOOGLE_CSE_API_KEY+GOOGLE_CSE_ID, or BING_SEARCH_API_KEY on the Celery worker process"
        ],
    }


def structured_summary(structured: dict[str, Any]) -> dict[str, Any]:
    summ = structured.get("summary") if isinstance(structured.get("summary"), dict) else {}
    return {
        "url_count": len(structured.get("urls") or []) if isinstance(structured.get("urls"), list) else 0,
        "profile_count": summ.get("profile_count"),
        "breach_signal_count": summ.get("breach_signal_count"),
        "other_findings_count": len(structured.get("other_findings") or [])
        if isinstance(structured.get("other_findings"), list)
        else 0,
    }
