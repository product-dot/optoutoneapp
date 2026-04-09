"""Application configuration from environment variables."""

import os
from functools import lru_cache
from pathlib import Path

_backend_dir = Path(__file__).resolve().parent
try:
    from dotenv import load_dotenv

    load_dotenv(_backend_dir / ".env")
except ImportError:
    pass


class Settings:
    mongodb_uri: str = os.getenv("MONGODB_URI", "mongodb://localhost:27017")
    mongodb_db: str = os.getenv("MONGODB_DB", "pi_saas_db")
    redis_url: str = os.getenv("REDIS_URL", "redis://localhost:6379/0")
    spiderfoot_base_url: str = os.getenv("SPIDERFOOT_BASE_URL", "http://localhost:5001").rstrip("/")
    spiderfoot_api_key: str | None = os.getenv("SPIDERFOOT_API_KEY") or None
    celery_broker_url: str = os.getenv("CELERY_BROKER_URL", os.getenv("REDIS_URL", "redis://localhost:6379/0"))
    celery_result_backend: str = os.getenv(
        "CELERY_RESULT_BACKEND", os.getenv("REDIS_URL", "redis://localhost:6379/0")
    )
    cors_origins: list[str] = os.getenv("CORS_ORIGINS", "http://localhost:3000").split(",")
    # Comma-separated SpiderFoot modules for /startscan (empty = use code default).
    spiderfoot_module_list: str | None = os.getenv("SPIDERFOOT_MODULE_LIST") or None
    # Optional: run broker `site:` dorks via search APIs in the worker (not SpiderFoot).
    # Priority: ValueSERP → Google CSE → Bing (first with credentials wins).
    valueserp_api_key: str | None = os.getenv("VALUESERP_API_KEY") or None
    valueserp_location: str | None = os.getenv("VALUESERP_LOCATION") or None  # e.g. "United States"
    google_cse_api_key: str | None = os.getenv("GOOGLE_CSE_API_KEY") or None
    google_cse_id: str | None = os.getenv("GOOGLE_CSE_ID") or None
    bing_search_api_key: str | None = os.getenv("BING_SEARCH_API_KEY") or None
    serp_max_queries: int = int(
        os.getenv("SERP_MAX_QUERIES", os.getenv("BING_SERP_MAX_QUERIES", "8"))
    )
    # Concurrent SERP HTTP requests (ValueSERP / Google CSE / Bing). I/O-bound; cap to avoid provider rate limits.
    serp_max_concurrency: int = int(os.getenv("SERP_MAX_CONCURRENCY", "8"))
    # When true, Celery skips SpiderFoot and runs only ValueSERP (requires VALUESERP_API_KEY).
    skip_spiderfoot: bool = os.getenv("SKIP_SPIDERFOOT", "false").lower() in (
        "1",
        "true",
        "yes",
    )
    # When true, ValueSERP runs only the US people-search `site:` dorks (one per domain).
    serp_us_broker_domains_only: bool = os.getenv("SERP_US_BROKER_DOMAINS_ONLY", "false").lower() in (
        "1",
        "true",
        "yes",
    )
    # When true (default), US broker `site:` queries are ordered before other generated dorks
    # so SERP_MAX_QUERIES can cover all domains without being spent on pastebin/trello first.
    serp_prioritize_us_brokers: bool = os.getenv("SERP_PRIORITIZE_US_BROKERS", "true").lower() in (
        "1",
        "true",
        "yes",
    )


@lru_cache
def get_settings() -> Settings:
    return Settings()
