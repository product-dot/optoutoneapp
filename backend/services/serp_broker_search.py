"""
Run broker `site:` dorks through a SERP provider (not SpiderFoot).

Supported providers (set one; first match wins in `tasks.py`):

- **Serper.dev** (`SERPER_API_KEY`) — Google results via POST JSON `q`; ideal for full
  dorks like `site:whitepages.com "Jane Doe" "Chicago"` without Google CSE setup.
- **Google Custom Search** (`GOOGLE_CSE_API_KEY` + `GOOGLE_CSE_ID`)
- **Bing Web Search** (`BING_SEARCH_API_KEY`)

Stock SpiderFoot search modules do not execute these full dorks; this module does.
"""

from __future__ import annotations

from concurrent.futures import ThreadPoolExecutor
from typing import Any

import httpx

BING_SEARCH_URL = "https://api.bing.microsoft.com/v7.0/search"
GOOGLE_CSE_URL = "https://www.googleapis.com/customsearch/v1"
SERPER_SEARCH_URL = "https://google.serper.dev/search"

# Cap stored irrelevant hits in Mongo/API payloads (full count remains in relevance.dropped_irrelevant).
MAX_HITS_IRRELEVANT_STORED = 250


def serp_hit_matches_keyword(hit: dict[str, Any], keyword: str) -> bool:
    """
    True if the keyword appears to match title, snippet, or URL (case-insensitive).
    For multi-word keywords, requires every token (length >= 2) to appear somewhere in the combined text.
    """
    kw = keyword.strip().lower()
    if not kw:
        return True
    blob = f"{hit.get('title') or ''} {hit.get('snippet') or ''} {hit.get('url') or ''}".lower()
    if kw in blob:
        return True
    parts = [p for p in kw.split() if len(p) >= 2]
    if len(parts) >= 2:
        return all(p in blob for p in parts)
    return kw in blob


def finalize_serp_hits(
    hits: list[dict[str, Any]],
    keyword: str | None,
) -> tuple[list[dict[str, Any]], dict[str, int], list[dict[str, Any]]]:
    """
    Drop irrelevant hits (keyword not reflected in title/snippet/URL), then dedupe by URL.
    Also returns a capped list of irrelevant hits for UI (second tab).
    """
    kw = (keyword or "").strip()
    out: list[dict[str, Any]] = []
    seen: set[str] = set()
    dropped_dup = 0
    dropped_irrel = 0
    irrelevant_sample: list[dict[str, Any]] = []
    for h in hits:
        url = h.get("url")
        if not url or not isinstance(url, str):
            continue
        if kw and not serp_hit_matches_keyword(h, kw):
            dropped_irrel += 1
            if len(irrelevant_sample) < MAX_HITS_IRRELEVANT_STORED:
                irrelevant_sample.append(h)
            continue
        if url in seen:
            dropped_dup += 1
            continue
        seen.add(url)
        out.append(h)
    meta = {
        "dropped_irrelevant": dropped_irrel,
        "dropped_duplicate": dropped_dup,
        "hits_kept": len(out),
    }
    return out, meta, irrelevant_sample


def bing_web_search(query: str, api_key: str, count: int = 10) -> dict[str, Any]:
    """One Bing Web Search call; returns parsed hits or error info."""
    headers = {"Ocp-Apim-Subscription-Key": api_key}
    params = {"q": query, "count": min(count, 50), "mkt": "en-US"}
    with httpx.Client(timeout=45.0) as client:
        r = client.get(BING_SEARCH_URL, headers=headers, params=params)
    if r.status_code != 200:
        return {"error": f"bing_http_{r.status_code}", "body": r.text[:500]}
    try:
        data = r.json()
    except Exception as e:
        return {"error": "json_parse", "detail": str(e)}
    hits: list[dict[str, Any]] = []
    pages = data.get("webPages") or {}
    for item in pages.get("value") or []:
        hits.append(
            {
                "url": item.get("url"),
                "title": item.get("name"),
                "snippet": item.get("snippet"),
            }
        )
    return {"hits": hits, "query": query}


def google_cse_search(query: str, api_key: str, cx: str, num: int = 10) -> dict[str, Any]:
    """One Google Custom Search JSON API call."""
    params = {
        "key": api_key,
        "cx": cx,
        "q": query,
        "num": min(max(num, 1), 10),
    }
    with httpx.Client(timeout=45.0) as client:
        r = client.get(GOOGLE_CSE_URL, params=params)
    if r.status_code != 200:
        return {"error": f"google_http_{r.status_code}", "body": r.text[:500]}
    try:
        data = r.json()
    except Exception as e:
        return {"error": "json_parse", "detail": str(e)}
    hits: list[dict[str, Any]] = []
    for item in data.get("items") or []:
        hits.append(
            {
                "url": item.get("link"),
                "title": item.get("title"),
                "snippet": item.get("snippet"),
            }
        )
    return {"hits": hits, "query": query}


def serper_google_search(
    query: str,
    api_key: str,
    *,
    location: str | None = None,
) -> dict[str, Any]:
    """
    One Serper.dev Google web search. POST JSON with `q` verbatim (use for `site:` dorks).
    See https://serper.dev
    """
    payload: dict[str, Any] = {
        "q": query,
        "gl": "us",
        "hl": "en",
    }
    if location:
        payload["location"] = location

    headers = {
        "X-API-KEY": api_key.strip(),
        "Content-Type": "application/json",
    }

    with httpx.Client(timeout=120.0) as client:
        r = client.post(SERPER_SEARCH_URL, headers=headers, json=payload)

    try:
        data = r.json()
    except Exception as e:
        return {"error": "json_parse", "detail": str(e), "http": r.status_code}

    if r.status_code != 200:
        err = (
            (data.get("message") if isinstance(data, dict) else None)
            or (data.get("error") if isinstance(data, dict) else None)
            or r.text[:400]
        )
        return {"error": f"serper_http_{r.status_code}", "detail": str(err)}

    if not isinstance(data, dict):
        return {"error": "serper_api", "detail": "unexpected_response"}

    hits: list[dict[str, Any]] = []
    organic = data.get("organic") or data.get("organic_results") or []
    for item in organic:
        if not isinstance(item, dict):
            continue
        url = item.get("link") or item.get("url")
        hits.append(
            {
                "url": url,
                "title": item.get("title"),
                "snippet": item.get("snippet"),
            }
        )

    return {"hits": hits, "query": query}


def _order_queries(
    generated_queries: list[str], *, prefer_site_prefix: bool
) -> list[str]:
    qlist = list(generated_queries)
    if prefer_site_prefix:
        site_first = [q for q in qlist if q.strip().lower().startswith("site:")]
        rest = [q for q in qlist if q not in site_first]
        return site_first + rest
    return qlist


def _run_serper_one(
    q: str,
    api_key: str,
    location: str | None,
) -> tuple[str, dict[str, Any]]:
    return q, serper_google_search(q, api_key, location=location)


def enrich_broker_queries_serper(
    generated_queries: list[str],
    api_key: str,
    *,
    location: str | None = None,
    max_queries: int = 8,
    prefer_site_prefix: bool = True,
    keyword: str | None = None,
    max_concurrency: int = 8,
) -> dict[str, Any]:
    """Run broker dorks through Serper.dev (Google SERP); parallel HTTP; filter + dedupe hits."""
    ordered = _order_queries(generated_queries, prefer_site_prefix=prefer_site_prefix)
    queries_to_run = [q.strip() for q in ordered[:max_queries] if q.strip()]
    out_queries: list[str] = []
    all_hits: list[dict[str, Any]] = []
    errors: list[str] = []

    workers = min(max(max_concurrency, 1), len(queries_to_run)) if queries_to_run else 1

    def collect_from_pairs(pairs: list[tuple[str, dict[str, Any]]]) -> None:
        nonlocal out_queries, all_hits, errors
        for q, res in pairs:
            out_queries.append(q)
            if "error" in res:
                errors.append(f"{q[:80]}: {res.get('error')} {res.get('detail', '')}")
                continue
            for h in res.get("hits") or []:
                all_hits.append({"source_query": q, **h})

    if len(queries_to_run) <= 1 or workers <= 1:
        pairs = [_run_serper_one(q, api_key, location) for q in queries_to_run]
        collect_from_pairs(pairs)
    else:
        with ThreadPoolExecutor(max_workers=workers) as ex:
            pairs = list(ex.map(lambda q: _run_serper_one(q, api_key, location), queries_to_run))
        collect_from_pairs(pairs)

    hits_raw_count = len(all_hits)
    hits_final, rel_meta, hits_irrelevant = finalize_serp_hits(all_hits, keyword)

    return {
        "engine": "serper_google",
        "queries_run": out_queries,
        "hits": hits_final,
        "hits_irrelevant": hits_irrelevant,
        "hits_raw_count": hits_raw_count,
        "relevance": rel_meta,
        "errors": errors,
    }


def _run_google_one(
    q: str,
    api_key: str,
    cx: str,
) -> tuple[str, dict[str, Any]]:
    return q, google_cse_search(q, api_key, cx)


def enrich_broker_queries_google(
    generated_queries: list[str],
    api_key: str,
    cx: str,
    *,
    max_queries: int = 8,
    prefer_site_prefix: bool = True,
    keyword: str | None = None,
    max_concurrency: int = 8,
) -> dict[str, Any]:
    """Run up to `max_queries` dorks through Google Custom Search."""
    ordered = _order_queries(generated_queries, prefer_site_prefix=prefer_site_prefix)
    queries_to_run = [q.strip() for q in ordered[:max_queries] if q.strip()]
    out_queries: list[str] = []
    all_hits: list[dict[str, Any]] = []
    errors: list[str] = []

    workers = min(max(max_concurrency, 1), len(queries_to_run)) if queries_to_run else 1

    def collect_from_pairs(pairs: list[tuple[str, dict[str, Any]]]) -> None:
        nonlocal out_queries, all_hits, errors
        for q, res in pairs:
            out_queries.append(q)
            if "error" in res:
                errors.append(f"{q[:80]}: {res.get('error')}")
                continue
            for h in res.get("hits") or []:
                all_hits.append({"source_query": q, **h})

    if len(queries_to_run) <= 1 or workers <= 1:
        pairs = [_run_google_one(q, api_key, cx) for q in queries_to_run]
        collect_from_pairs(pairs)
    else:
        with ThreadPoolExecutor(max_workers=workers) as ex:
            pairs = list(
                ex.map(lambda q: _run_google_one(q, api_key, cx), queries_to_run)
            )
        collect_from_pairs(pairs)

    hits_raw_count = len(all_hits)
    hits_final, rel_meta, hits_irrelevant = finalize_serp_hits(all_hits, keyword)

    return {
        "engine": "google_custom_search_api_v1",
        "queries_run": out_queries,
        "hits": hits_final,
        "hits_irrelevant": hits_irrelevant,
        "hits_raw_count": hits_raw_count,
        "relevance": rel_meta,
        "errors": errors,
    }


def _run_bing_one(q: str, api_key: str) -> tuple[str, dict[str, Any]]:
    return q, bing_web_search(q, api_key)


def enrich_broker_queries_bing(
    generated_queries: list[str],
    api_key: str,
    *,
    max_queries: int = 8,
    prefer_site_prefix: bool = True,
    keyword: str | None = None,
    max_concurrency: int = 8,
) -> dict[str, Any]:
    """
    Run up to `max_queries` dorks through Bing. Prefer lines starting with `site:`.
    """
    ordered = _order_queries(generated_queries, prefer_site_prefix=prefer_site_prefix)
    queries_to_run = [q.strip() for q in ordered[:max_queries] if q.strip()]

    out_queries: list[str] = []
    all_hits: list[dict[str, Any]] = []
    errors: list[str] = []

    workers = min(max(max_concurrency, 1), len(queries_to_run)) if queries_to_run else 1

    def collect_from_pairs(pairs: list[tuple[str, dict[str, Any]]]) -> None:
        nonlocal out_queries, all_hits, errors
        for q, res in pairs:
            out_queries.append(q)
            if "error" in res:
                errors.append(f"{q[:80]}: {res.get('error')}")
                continue
            for h in res.get("hits") or []:
                all_hits.append({"source_query": q, **h})

    if len(queries_to_run) <= 1 or workers <= 1:
        pairs = [_run_bing_one(q, api_key) for q in queries_to_run]
        collect_from_pairs(pairs)
    else:
        with ThreadPoolExecutor(max_workers=workers) as ex:
            pairs = list(ex.map(lambda q: _run_bing_one(q, api_key), queries_to_run))
        collect_from_pairs(pairs)

    hits_raw_count = len(all_hits)
    hits_final, rel_meta, hits_irrelevant = finalize_serp_hits(all_hits, keyword)

    return {
        "engine": "bing_web_search_v7",
        "queries_run": out_queries,
        "hits": hits_final,
        "hits_irrelevant": hits_irrelevant,
        "hits_raw_count": hits_raw_count,
        "relevance": rel_meta,
        "errors": errors,
    }
