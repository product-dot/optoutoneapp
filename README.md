# PI Removal SaaS — Basic Tier (Backend + Dashboard)

FastAPI + Motor (MongoDB) + Celery + Redis + SpiderFoot REST API, plus a Next.js dashboard for submitting scans and polling status.

## Architecture

- **POST `/api/v1/scan`** — Validates input, stores a `scan_results` document, enqueues a Celery task, returns `task_id` for polling.
- **Celery** — Starts a SpiderFoot scan via `POST /startscan` (CherryPy JSON API), polls `/scanstatus`, then fetches `/scaneventresults` with `filterfp=true`, parses events, and writes structured results to MongoDB.
- **SpiderFoot** — Open-source SpiderFoot exposes JSON endpoints on port **5001** by default (not `/api/scan/new`; that is a different product). This project uses the stock endpoints: `/startscan`, `/scanstatus`, `/scaneventresults`.

## Prerequisites

- Python 3.11+
- Node.js 20+
- Docker (for MongoDB, Redis, SpiderFoot)

## 1. Start infrastructure

```bash
cd "/Users/gayatriahi/Desktop/Venus Tech/PI"
docker compose up -d
```

Wait until SpiderFoot responds (first run may take a minute):

```bash
curl -s http://localhost:5001/ping
```

If the SpiderFoot image fails to pull or run, build from the official repository:

```bash
git clone https://github.com/smicallef/spiderfoot.git /tmp/spiderfoot
cd /tmp/spiderfoot
docker build -t spiderfoot:local .
docker run -d --name spiderfoot -p 5001:5001 -v spiderfoot-data:/var/lib/spiderfoot spiderfoot:local
```

## 2. Backend (FastAPI)

```bash
cd "/Users/gayatriahi/Desktop/Venus Tech/PI/backend"
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
```

Optional environment variables (defaults match Docker Compose):

| Variable | Default |
|----------|---------|
| `MONGODB_URI` | `mongodb://localhost:27017` |
| `MONGODB_DB` | `pi_saas_db` |
| `REDIS_URL` | `redis://localhost:6379/0` |
| `CELERY_BROKER_URL` | same as `REDIS_URL` |
| `CELERY_RESULT_BACKEND` | same as `REDIS_URL` |
| `SPIDERFOOT_BASE_URL` | `http://localhost:5001` |
| `CORS_ORIGINS` | `http://localhost:3000` |
| `SPIDERFOOT_MODULE_LIST` | (optional) override comma-separated modules for `/startscan` |
| `VALUESERP_API_KEY` | (optional) [ValueSERP](https://www.valueserp.com/) — **preferred** if set; runs full Google-style `q=` dorks (e.g. `site:broker.com "name"`) without Google CSE |
| `VALUESERP_LOCATION` | (optional) e.g. `United States` — passed to ValueSERP `location` for US-focused SERPs |
| `GOOGLE_CSE_API_KEY` | (optional) Google Custom Search JSON API — used if ValueSERP key not set |
| `GOOGLE_CSE_ID` | (optional) Programmable Search Engine ID (`cx`) |
| `BING_SEARCH_API_KEY` | (optional) Azure Bing Web Search v7 — lowest priority |
| `SERP_MAX_QUERIES` | `8` — max dork queries per scan (alias: `BING_SERP_MAX_QUERIES`) |

See `backend/docs/broker_search_engine_strategy.md` for how broker dorks, SpiderFoot search modules, and SERP enrichment fit together.

Run the API:

```bash
uvicorn main:app --reload --host 0.0.0.0 --port 8000
```

## 3. Celery worker

In a **second** terminal (same venv):

```bash
cd "/Users/gayatriahi/Desktop/Venus Tech/PI/backend"
source .venv/bin/activate
celery -A tasks worker --loglevel=info
```

## 4. Dashboard (Next.js)

```bash
cd "/Users/gayatriahi/Desktop/Venus Tech/PI/dashboard"
npm install
npm run dev
```

Open `http://localhost:3000`. The UI calls `http://localhost:8000` by default. Copy `dashboard/.env.example` to `dashboard/.env.local` and set `NEXT_PUBLIC_API_URL` if the API runs elsewhere.

## API summary

| Method | Path | Description |
|--------|------|-------------|
| `POST` | `/api/v1/scan` | Body: `keyword`, `keyword_type` (`name` \| `email` \| `phone` \| `username`), optional `location`, optional `user_id` |
| `GET` | `/api/v1/scan/{task_id}/status` | Poll scan progress |
| `GET` | `/api/v1/scan/{task_id}/results` | 409 until complete; then structured results |
| `GET` | `/health` | Liveness |

## Notes

- SpiderFoot accepts **one** primary target per scan (`scantarget`). The backend also generates **broker `site:` dorks** (US list + IntelTechniques-style strings). Those dorks are stored on each scan and, if **`VALUESERP_API_KEY`** (preferred), or **`GOOGLE_CSE_*`**, or **`BING_SEARCH_API_KEY`** is set, are executed from the Celery worker via that SERP provider so result URLs can appear without scraping brokers directly.
- In SpiderFoot’s UI, enable **Bing** / **Google** module API keys for `sfp_bingsearch` / `sfp_googlesearch` (defaults in code). Those modules primarily footprint **domains**; full dork execution is handled by **`BING_SEARCH_API_KEY`** in this app—see `backend/docs/broker_search_engine_strategy.md`.
- If a module is missing in your SpiderFoot build, set `SPIDERFOOT_MODULE_LIST` or edit `DEFAULT_SPIDERFOOT_BASE_MODULES` in `backend/services/spiderfoot_client.py`.

# PI
