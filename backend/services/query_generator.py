"""
IntelTechniques-style open-web search query strings for PI discovery.

`build_inteltechniques_queries()` is pure Python: pastebin/trello, filetypes, HIBP/social
lines by keyword type, US broker `site:` lines, and Google/DDG URL templates. The Celery
worker feeds the selected subset to Serper/CSE/Bing (see `tasks._queries_for_serp`).
SpiderFoot does not generate these strings; it runs a separate OSINT scan when enabled.
"""

from urllib.parse import quote_plus

from schemas import KeywordType

from services.us_people_search_domains import iter_us_site_scoped_queries

# Representative data-broker / people-search URL patterns (educational OSINT style).
BROKER_URL_TEMPLATES: list[str] = [
    "https://www.google.com/search?q={q}",
    "https://duckduckgo.com/?q={q}",
]


def build_inteltechniques_queries(
    keyword: str,
    keyword_type: KeywordType,
    location: str | None,
) -> list[str]:
    """Generate dork-style and site-scoped queries from a keyword."""
    kw = keyword.strip()
    loc = (location or "").strip()
    loc_suffix = f" {loc}" if loc else ""

    queries: list[str] = [
        f'site:pastebin.com "{kw}"',
        f'site:trello.com "{kw}"',
        f'"{kw}"{loc_suffix} ext:pdf',
        f'"{kw}"{loc_suffix} ext:doc OR ext:docx',
        f'"{kw}" filetype:xls OR filetype:csv',
        f'intitle:"{kw}" OR inurl:"{kw}"',
        f'"{kw}" ("password" OR "passwd" OR "credential")',
    ]

    if keyword_type == KeywordType.email:
        queries.extend(
            [
                f'"{kw}" site:haveibeenpwned.com',
                f'"{kw}" (breach OR leaked OR dump)',
            ]
        )
    elif keyword_type == KeywordType.phone:
        queries.append(f'"{kw}" site:truecaller.com OR site:whocalled.us')
    elif keyword_type == KeywordType.username:
        queries.extend(
            [
                f'"{kw}" site:twitter.com OR site:x.com',
                f'"{kw}" site:instagram.com',
                f'"{kw}" site:linkedin.com/in',
            ]
        )
    elif keyword_type == KeywordType.name:
        queries.append(f'"{kw}"{loc_suffix} ("resume" OR "CV")')
    elif keyword_type == KeywordType.address:
        queries.extend(
            [
                f'"{kw}" (property OR assessor OR "public record")',
                f'"{kw}" site:whitepages.com OR site:spokeo.com OR site:truepeoplesearch.com',
                f'"{kw}" ("reverse address" OR "people search" OR directory)',
            ]
        )

    q_enc = quote_plus(f"{kw}{loc_suffix}")
    for tpl in BROKER_URL_TEMPLATES:
        queries.append(tpl.format(q=q_enc))

    # US people-search / directory domains (site-scoped dorks; see us_people_search_domains).
    queries.extend(iter_us_site_scoped_queries(kw, loc_suffix))

    # De-duplicate preserving order
    seen: set[str] = set()
    unique: list[str] = []
    for q in queries:
        if q not in seen:
            seen.add(q)
            unique.append(q)
    return unique
