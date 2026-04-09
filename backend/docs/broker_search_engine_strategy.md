# Broker discovery via search engines (design)

## Goal

Use **search engines** (Bing, Google, DuckDuckGo) to find **data-broker / people-search**
pages that mention the target, instead of scraping brokers directly. Search engines often
surface cached or indexed snippets and may avoid some origin protections.

## What this repo does

1. **Query generator** (`services/query_generator.py`, `us_people_search_domains.py`)  
   Emits dorks such as:  
   `site:truepeoplesearch.com "John Doe" "Chicago"`

2. **SpiderFoot** (optional OSINT)  
   - Configure **API keys inside SpiderFoot** for modules you enable (e.g. Bing, Google Custom Search).  
   - Default module list (override with `SPIDERFOOT_MODULE_LIST`) includes  
     `sfp_bingsearch` and `sfp_googlesearch` for broad OSINT alongside other modules.

3. **Important limitation (stock SpiderFoot)**  
   Built-in `sfp_bingsearch` / `sfp_googlesearch` modules consume **`INTERNET_NAME`** events and
   run queries like `site:{yourDomain}` for **domain footprinting**. They do **not** accept our
   full multi-token `site:broker "name" "location"` strings as the scan seed. So they **do not**
   automatically “run our dork list” end-to-end.

4. **SERP enrichment in this backend (recommended for dorks)**  
   Set **one** provider (first match wins):
   - **`VALUESERP_API_KEY`** — [ValueSERP](https://www.valueserp.com/) Google results; no Google CSE signup. Optional **`VALUESERP_LOCATION`** (e.g. `United States`).  
   - **`GOOGLE_CSE_API_KEY`** + **`GOOGLE_CSE_ID`** — Custom Search JSON API; CSE should search the **entire web** for `site:` dorks.  
   - **`BING_SEARCH_API_KEY`** — Azure Bing Web Search v7.  

   The Celery worker calls **`services/serp_broker_search.py`** to run up to **`SERP_MAX_QUERIES`**
   of your generated queries (preferring `site:` lines) and merges result URLs into
   `result.serp_broker_search`.

## SpiderFoot UI checklist

- Settings → Modules → enable **Bing** / **Google** and paste keys where required (SpiderFoot’s own modules).  
- Keys for **our** SERP step are separate, on the FastAPI/Celery host: **`GOOGLE_CSE_*`** and/or **`BING_SEARCH_API_KEY`**.

## References

- [Bing Web Search API](https://learn.microsoft.com/en-us/bing/search-apis/bing-web-search/overview)  
- [Google Custom Search JSON API](https://developers.google.com/custom-search/v1/overview) (not wired in this worker yet; Bing only for automated dork runs)
