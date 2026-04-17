# Broker discovery via search engines (design)

## Two separate pipelines

1. **IntelTechniques-style dorks (Python)** — `build_inteltechniques_queries()` in `query_generator.py` builds strings such as `site:pastebin.com`, filetype dorks, HIBP/social lines by `keyword_type`, US broker `site:` lines from `us_people_search_domains.py`, and Google/DuckDuckGo search URL templates. **SpiderFoot does not create these**; they are generated in code and stored on each scan.

2. **SERP execution (Serper / Google CSE / Bing)** — The Celery worker passes a **subset** of those strings to the configured SERP API (`_queries_for_serp` in `tasks.py`). With **`SERP_US_BROKER_DOMAINS_ONLY=false`** (default), the full generated list is eligible (subject to `SERP_MAX_QUERIES` and `SERP_PRIORITIZE_US_BROKERS`). With **`SERP_US_BROKER_DOMAINS_ONLY=true`**, only the US broker `site:` lines run.

3. **SpiderFoot OSINT (optional but default on)** — When **`SKIP_SPIDERFOOT=false`** (default), the worker also starts a **SpiderFoot** scan against the normalized target (`POST …/startscan` on `SPIDERFOOT_BASE_URL`, port **5001** by default). That is **additional** OSINT (modules like HIBP, Bing/Google inside SpiderFoot)—not a replacement for the Python dork strings. If SpiderFoot is unreachable and Serper keys exist, the worker can fall back to SERP-only (see `tasks.py`).

## SERP provider priority

1. **`SERPER_API_KEY`** — [Serper.dev](https://serper.dev/)  
2. **`GOOGLE_CSE_API_KEY`** + **`GOOGLE_CSE_ID`**  
3. **`BING_SEARCH_API_KEY`**

## Environment summary

| Variable | Default | Meaning |
|----------|---------|---------|
| `SKIP_SPIDERFOOT` | `false` | Run SpiderFoot then SERP enrichment |
| `SERP_US_BROKER_DOMAINS_ONLY` | `false` | SERP runs full IntelTechniques-style list (not US brokers only) |
| `SERP_PRIORITIZE_US_BROKERS` | `true` | When not US-only, order US `site:` lines before other dorks |

## References

- [Bing Web Search API](https://learn.microsoft.com/en-us/bing/search-apis/bing-web-search/overview)  
- [Google Custom Search JSON API](https://developers.google.com/custom-search/v1/overview)  
- [Serper.dev](https://serper.dev/)  
- [SpiderFoot](https://www.spiderfoot.net/)
