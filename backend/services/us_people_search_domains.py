"""
US-focused public people-search, directory, and listing domains.

These are commonly used in OSINT-style “where might my data appear?” workflows
(PI removal / exposure mapping). They are **not** an endorsement of any service.

Execution note
---------------
SpiderFoot’s `/startscan` takes one `scantarget` and a module list; it does not
accept this domain list as a structured parameter. We emit `site:…` dorks in
`build_inteltechniques_queries()`. To run those dorks against a **search engine**
automatically, set **`BING_SEARCH_API_KEY`** on the API/Celery host so
`services/serp_broker_search.py` can call Bing Web Search. See
`docs/broker_search_engine_strategy.md`. SpiderFoot UI keys apply to SpiderFoot
modules (`sfp_bingsearch`, etc.), which behave differently from our Bing SERP step.
"""

from __future__ import annotations

# Hostnames only (no scheme/path). Prefer apex domains used for people search.
USA_PEOPLE_SEARCH_AND_DIRECTORY_DOMAINS: list[str] = [
    # Large people-search / “background check” style (US market)
    "whitepages.com",
    "yellowpages.com",
    "spokeo.com",
    "intelius.com",
    "beenverified.com",
    "fastpeoplesearch.com",
    "truepeoplesearch.com",
    "ussearch.com",
    "peoplefinder.com",
    "anywho.com",
    "peekyou.com",
    "radaris.com",
    "neighbors.com",
    "mylife.com",
    "zabasearch.com",
    "usphonebook.com",
    "instantcheckmate.com",
    "truthfinder.com",
    "peoplesearchnow.com",
    "numlookup.com",
    "thatsthem.com",
    "cyberbackgroundchecks.com",
    "familytreenow.com",
    "searchpeoplefree.com",
    "publicrecordsnow.com",
    "addresses.com",
    "411.com",
    "peoplelookup.com",
    "veromi.net",
    "privateeye.com",
    # Business / local listings (often surface names + phones in US)
    "superpages.com",
    "manta.com",
    "bbb.org",
    "mapquest.com",
    "yelp.com",
    "angi.com",
    "nextdoor.com",
    "linkedin.com",
]

def iter_us_site_scoped_queries(keyword: str, location_suffix: str) -> list[str]:
    """Return one `site:domain.com "keyword"` line per US broker/directory domain."""
    kw = keyword.strip()
    if not kw:
        return []
    loc = location_suffix.strip()
    tail = f" {loc}" if loc else ""
    return [f'site:{d} "{kw}"{tail}' for d in USA_PEOPLE_SEARCH_AND_DIRECTORY_DOMAINS]
