"""
HTTP client for the SpiderFoot CherryPy JSON API (open-source SpiderFoot 4.x).

Endpoints (default port 5001):
  POST /startscan — form fields: scanname, scantarget, modulelist, typelist, usecase
  GET  /scanstatus?id=<scanId>
  GET  /scaneventresults?id=<scanId>&filterfp=true
"""

from __future__ import annotations

import json
from typing import Any

import httpx

from config import get_settings

# Default: OSINT + Bing/Google **search engine** modules (API keys configured inside SpiderFoot UI).
# Note: those modules footprint **domains** via `site:{domain}`; they do not execute our
# full `site:broker "name"` dorks — see `docs/broker_search_engine_strategy.md` and SERP enrichment.
DEFAULT_SPIDERFOOT_BASE_MODULES = (
    "sfp_spider,sfp_haveibeenpwned,sfp_bingsearch,sfp_googlesearch"
)
# Username / handle discovery (GitHub + account correlation — upstream SpiderFoot).
USERNAME_MODULES = "sfp_github,sfp_social,sfp_accounts,sfp_socialprofiles"


def _base_modules() -> str:
    s = get_settings()
    if s.spiderfoot_module_list:
        return s.spiderfoot_module_list.strip()
    return DEFAULT_SPIDERFOOT_BASE_MODULES


def module_list_for_keyword_type(keyword_type: str | None) -> str:
    """Prefer GitHub/social modules for usernames; keep base modules for all scans."""
    base = _base_modules()
    kt = (keyword_type or "").lower().strip()
    if kt == "username":
        return f"{base},{USERNAME_MODULES}"
    if kt in ("name", "address"):
        return f"{base},sfp_social,sfp_accounts,sfp_socialprofiles"
    return base


DEFAULT_MODULES = DEFAULT_SPIDERFOOT_BASE_MODULES


class SpiderFootClient:
    def __init__(self, base_url: str, api_key: str | None = None, timeout: float = 120.0):
        self.base_url = base_url.rstrip("/")
        self.api_key = api_key
        self.timeout = timeout

    def _headers(self) -> dict[str, str]:
        h = {"Accept": "application/json"}
        if self.api_key:
            h["Authorization"] = f"Bearer {self.api_key}"
        return h

    def start_scan(
        self,
        scan_name: str,
        target: str,
        modulelist: str | None = None,
    ) -> str:
        """Start a scan; returns SpiderFoot scan id. Raises RuntimeError on failure."""
        if modulelist is None:
            modulelist = DEFAULT_MODULES
        data = {
            "scanname": scan_name,
            "scantarget": target,
            "modulelist": modulelist,
            "typelist": "",
            "usecase": "",
        }
        with httpx.Client(timeout=self.timeout) as client:
            r = client.post(
                f"{self.base_url}/startscan",
                data=data,
                headers=self._headers(),
            )
        if r.status_code >= 400:
            raise RuntimeError(f"SpiderFoot startscan HTTP {r.status_code}: {r.text[:500]}")

        body = r.text
        try:
            parsed = json.loads(body)
        except json.JSONDecodeError:
            raise RuntimeError(f"SpiderFoot startscan returned non-JSON: {body[:300]}")

        if isinstance(parsed, list) and len(parsed) >= 2 and parsed[0] == "SUCCESS":
            return str(parsed[1])
        if isinstance(parsed, list) and parsed[0] == "ERROR":
            raise RuntimeError(f"SpiderFoot: {parsed[1] if len(parsed) > 1 else parsed}")
        raise RuntimeError(f"Unexpected SpiderFoot response: {parsed}")

    def scan_status(self, scan_id: str) -> dict[str, Any]:
        """Return raw scanstatus JSON list/dict."""
        with httpx.Client(timeout=60.0) as client:
            r = client.get(
                f"{self.base_url}/scanstatus",
                params={"id": scan_id},
                headers=self._headers(),
            )
        r.raise_for_status()
        return r.json()

    def event_results(self, scan_id: str, filter_fp: bool = True) -> list[Any]:
        with httpx.Client(timeout=120.0) as client:
            r = client.get(
                f"{self.base_url}/scaneventresults",
                params={"id": scan_id, "filterfp": str(filter_fp).lower()},
                headers=self._headers(),
            )
        r.raise_for_status()
        data = r.json()
        return data if isinstance(data, list) else []
