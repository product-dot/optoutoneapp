"""
Direct lookups that complement SpiderFoot (which often returns 0 events without API keys).

GitHub public user API works without auth for low volume; requires a descriptive User-Agent.
"""

from __future__ import annotations

from typing import Any

import httpx

from schemas import KeywordType

GITHUB_HEADERS = {
    "Accept": "application/vnd.github+json",
    "User-Agent": "PI-Removal-SaaS/1.0 (basic-tier; educational OSINT)",
}


def _strip_username(s: str) -> str:
    return s.strip().strip('"').strip("'")


def enrich_github_user(username: str) -> dict[str, Any] | None:
    """
    If the GitHub user exists, return a small profile record and canonical URL.
    Returns None if 404 or empty handle.
    """
    un = _strip_username(username)
    if not un or "/" in un or " " in un:
        return None

    url = f"https://api.github.com/users/{un}"
    try:
        with httpx.Client(timeout=30.0) as client:
            r = client.get(url, headers=GITHUB_HEADERS)
    except httpx.HTTPError:
        return {"lookup_error": "network_error", "attempted_url": url}

    if r.status_code == 404:
        return None
    if r.status_code != 200:
        return {
            "lookup_error": f"github_http_{r.status_code}",
            "attempted_url": url,
            "detail": r.text[:300] if r.text else "",
        }

    data = r.json()
    html_url = data.get("html_url") or f"https://github.com/{un}"
    return {
        "platform": "github",
        "url": html_url,
        "login": data.get("login"),
        "name": data.get("name"),
        "bio": data.get("bio"),
        "company": data.get("company"),
        "location": data.get("location"),
        "blog": data.get("blog"),
        "public_repos": data.get("public_repos"),
        "followers": data.get("followers"),
        "created_at": data.get("created_at"),
    }


def supplemental_for_keyword(keyword: str, keyword_type: KeywordType) -> dict[str, Any]:
    """Structured add-ons merged into scan result when SpiderFoot has few/no events."""
    out: dict[str, Any] = {"github": None}
    if keyword_type in (KeywordType.username, KeywordType.name):
        # Names with spaces are not GitHub logins; skip unless single-token name looks like a handle
        raw = keyword.strip()
        if keyword_type == KeywordType.username or (
            keyword_type == KeywordType.name and " " not in raw and len(raw) >= 2
        ):
            out["github"] = enrich_github_user(raw)
    return out
