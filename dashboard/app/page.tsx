"use client";

import { useCallback, useEffect, useRef, useState } from "react";

const API_BASE =
  process.env.NEXT_PUBLIC_API_URL?.replace(/\/$/, "") || "http://localhost:8000";

/** Survives refresh; cleared when the scan finishes or you start a new one. */
const ACTIVE_TASK_STORAGE_KEY = "pi_dashboard_active_task_id";

type KeywordType = "name" | "email" | "phone" | "username";

type ScanCreateResponse = {
  task_id: string;
  scan_id: string;
  user_id: string;
  generated_queries: string[];
};

type ScanStatus = {
  task_id: string;
  scan_id: string;
  user_id: string;
  status: string;
  progress: number;
  message: string | null;
  spiderfoot_scan_id: string | null;
  spiderfoot_target?: string | null;
  keyword: string;
  updated_at?: string | null;
  started_at?: string | null;
};

type ScanResults = {
  task_id: string;
  scan_id: string;
  status: string;
  result: Record<string, unknown> | null;
  error: string | null;
};

export default function Home() {
  const [keyword, setKeyword] = useState("");
  const [keywordType, setKeywordType] = useState<KeywordType>("email");
  const [location, setLocation] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [taskId, setTaskId] = useState<string | null>(null);
  const [status, setStatus] = useState<ScanStatus | null>(null);
  const [results, setResults] = useState<ScanResults | null>(null);
  const [queriesPreview, setQueriesPreview] = useState<string[] | null>(null);
  const [nowTs, setNowTs] = useState<number>(Date.now());
  const pollRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const stopPolling = useCallback(() => {
    if (pollRef.current) {
      clearInterval(pollRef.current);
      pollRef.current = null;
    }
  }, []);

  const fetchResults = useCallback(async (tid: string) => {
    const r = await fetch(`${API_BASE}/api/v1/scan/${tid}/results`);
    if (r.status === 409) return null;
    if (!r.ok) throw new Error(await r.text());
    return (await r.json()) as ScanResults;
  }, []);

  const startPolling = useCallback(
    (tid: string) => {
      stopPolling();
      const tick = async () => {
        try {
          const r = await fetch(`${API_BASE}/api/v1/scan/${tid}/status`);
          if (!r.ok) return;
          const s = (await r.json()) as ScanStatus;
          setStatus(s);
          if (s.status === "completed" || s.status === "failed") {
            stopPolling();
            try {
              sessionStorage.removeItem(ACTIVE_TASK_STORAGE_KEY);
            } catch {
              /* ignore */
            }
            const res = await fetchResults(tid);
            setResults(res);
            setLoading(false);
          }
        } catch (e) {
          setError(e instanceof Error ? e.message : "Poll failed");
          stopPolling();
          setLoading(false);
        }
      };
      void tick();
      pollRef.current = setInterval(tick, 2500);
    },
    [fetchResults, stopPolling]
  );

  useEffect(() => {
    return () => stopPolling();
  }, [stopPolling]);

  useEffect(() => {
    const t = setInterval(() => setNowTs(Date.now()), 1000);
    return () => clearInterval(t);
  }, []);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      let tid: string | null = null;
      try {
        tid = sessionStorage.getItem(ACTIVE_TASK_STORAGE_KEY);
      } catch {
        return;
      }
      if (!tid) return;
      try {
        const r = await fetch(`${API_BASE}/api/v1/scan/${tid}/status`);
        if (r.status === 404) {
          sessionStorage.removeItem(ACTIVE_TASK_STORAGE_KEY);
          return;
        }
        if (!r.ok) return;
        const s = (await r.json()) as ScanStatus;
        if (cancelled) return;
        setTaskId(tid);
        setStatus(s);
        if (s.status === "pending" || s.status === "running") {
          setLoading(true);
          startPolling(tid);
        } else if (s.status === "completed" || s.status === "failed") {
          setLoading(false);
          const res = await fetchResults(tid);
          if (!cancelled) setResults(res);
          sessionStorage.removeItem(ACTIVE_TASK_STORAGE_KEY);
        }
      } catch {
        sessionStorage.removeItem(ACTIVE_TASK_STORAGE_KEY);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [fetchResults, startPolling]);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setResults(null);
    setStatus(null);
    setQueriesPreview(null);
    setLoading(true);
    stopPolling();

    try {
      const r = await fetch(`${API_BASE}/api/v1/scan`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          keyword: keyword.trim(),
          keyword_type: keywordType,
          location: location.trim() || null,
        }),
      });
      if (!r.ok) {
        const t = await r.text();
        throw new Error(t || r.statusText);
      }
      const data = (await r.json()) as ScanCreateResponse;
      try {
        sessionStorage.setItem(ACTIVE_TASK_STORAGE_KEY, data.task_id);
      } catch {
        /* ignore */
      }
      setTaskId(data.task_id);
      setQueriesPreview(data.generated_queries);
      setStatus({
        task_id: data.task_id,
        scan_id: data.scan_id,
        user_id: data.user_id,
        status: "pending",
        progress: 0,
        message: "Queued",
        spiderfoot_scan_id: null,
        spiderfoot_target: null,
        keyword: keyword.trim(),
        started_at: new Date().toISOString(),
      });
      startPolling(data.task_id);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Request failed");
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100">
      <div className="mx-auto max-w-4xl px-4 py-12">
        <header className="mb-10">
          <p className="text-xs uppercase tracking-[0.2em] text-emerald-400/90">
            Basic tier
          </p>
          <h1 className="mt-2 text-3xl font-semibold tracking-tight text-white">
            Personal information exposure scan
          </h1>
          <p className="mt-3 max-w-2xl text-sm leading-relaxed text-zinc-400">
            Submit a single keyword (name, email, phone, or username). The API
            queues an OSINT scan via SpiderFoot and stores normalized findings
            for this dashboard.
          </p>
        </header>

        <form
          onSubmit={onSubmit}
          className="rounded-2xl border border-zinc-800 bg-zinc-900/50 p-6 shadow-xl backdrop-blur"
        >
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="block sm:col-span-2">
              <span className="text-xs font-medium text-zinc-400">Keyword</span>
              <input
                className="mt-1 w-full rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-2 text-sm text-white outline-none ring-emerald-500/30 focus:ring-2"
                value={keyword}
                onChange={(e) => setKeyword(e.target.value)}
                placeholder="e.g. jane@example.com"
                required
              />
            </label>
            <label className="block">
              <span className="text-xs font-medium text-zinc-400">Type</span>
              <select
                className="mt-1 w-full rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-2 text-sm text-white outline-none focus:ring-2 focus:ring-emerald-500/30"
                value={keywordType}
                onChange={(e) => setKeywordType(e.target.value as KeywordType)}
              >
                <option value="email">Email</option>
                <option value="username">Username</option>
                <option value="phone">Phone</option>
                <option value="name">Name</option>
              </select>
            </label>
            <label className="block">
              <span className="text-xs font-medium text-zinc-400">
                Location (optional)
              </span>
              <input
                className="mt-1 w-full rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-2 text-sm text-white outline-none focus:ring-2 focus:ring-emerald-500/30"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                placeholder="City, region"
              />
            </label>
          </div>
          <div className="mt-6 flex flex-wrap items-center gap-3">
            <button
              type="submit"
              disabled={loading || !keyword.trim()}
              className="rounded-lg bg-emerald-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-emerald-500 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {loading ? "Scan running…" : "Start scan"}
            </button>
            {taskId && (
              <span className="font-mono text-xs text-zinc-500">
                task_id: {taskId}
              </span>
            )}
          </div>
        </form>

        {error && (
          <div className="mt-6 rounded-lg border border-red-900/80 bg-red-950/40 px-4 py-3 text-sm text-red-200">
            {error}
          </div>
        )}

        {status && (
          <section className="mt-10 rounded-2xl border border-zinc-800 bg-zinc-900/40 p-6">
            <h2 className="text-sm font-semibold text-white">Status</h2>
            <div className="mt-4">
              <div className="h-2 w-full overflow-hidden rounded-full bg-zinc-800">
                <div
                  className="h-full rounded-full bg-emerald-500 transition-all duration-700"
                  style={{ width: `${Math.max(0, Math.min(100, status.progress))}%` }}
                />
              </div>
            </div>
            <dl className="mt-4 grid gap-3 text-sm sm:grid-cols-2">
              <div>
                <dt className="text-zinc-500">State</dt>
                <dd className="font-medium text-emerald-400">
                  {status.status}
                  {status.status === "running" ? " (live)" : ""}
                </dd>
              </div>
              <div>
                <dt className="text-zinc-500">Progress</dt>
                <dd className="font-medium">{status.progress}%</dd>
              </div>
              <div>
                <dt className="text-zinc-500">Elapsed</dt>
                <dd className="font-medium">
                  {(() => {
                    const startedMs = parseApiDate(status.started_at);
                    if (!startedMs) return "—";
                    const elapsed = Math.max(0, Math.floor((nowTs - startedMs) / 1000));
                    return formatDuration(elapsed);
                  })()}
                </dd>
              </div>
              <div>
                <dt className="text-zinc-500">Estimated remaining</dt>
                <dd className="font-medium text-zinc-300">
                  {(() => {
                    if (status.status !== "running") return "—";
                    if (status.progress <= 10 || status.progress >= 95) return "calculating…";
                    const startedMs = parseApiDate(status.started_at);
                    if (!startedMs) return "calculating…";
                    const elapsed = Math.max(1, Math.floor((nowTs - startedMs) / 1000));
                    // Avoid noisy ETAs at very early progress by clamping to a sensible window.
                    const eta = Math.round((elapsed / status.progress) * (100 - status.progress));
                    if (eta > 7200) return "calculating…";
                    return formatDuration(Math.max(0, eta));
                  })()}
                </dd>
              </div>
              <div className="sm:col-span-2">
                <dt className="text-zinc-500">Message</dt>
                <dd className="text-zinc-300">{status.message ?? "—"}</dd>
              </div>
              {status.spiderfoot_target && (
                <div className="sm:col-span-2">
                  <dt className="text-zinc-500">SpiderFoot target</dt>
                  <dd className="font-mono text-xs text-zinc-400 break-all">
                    {status.spiderfoot_target}
                  </dd>
                </div>
              )}
              {status.spiderfoot_scan_id && (
                <div className="sm:col-span-2">
                  <dt className="text-zinc-500">SpiderFoot scan</dt>
                  <dd className="font-mono text-xs text-zinc-400">
                    {status.spiderfoot_scan_id}
                  </dd>
                </div>
              )}
              {status.updated_at && (
                <div className="sm:col-span-2">
                  <dt className="text-zinc-500">Last update</dt>
                  <dd className="text-zinc-400">
                    {(() => {
                      const updatedMs = parseApiDate(status.updated_at);
                      return updatedMs ? new Date(updatedMs).toLocaleTimeString() : "—";
                    })()}
                  </dd>
                </div>
              )}
            </dl>
          </section>
        )}

        {queriesPreview && queriesPreview.length > 0 && (
          <section className="mt-8 rounded-2xl border border-zinc-800 bg-zinc-900/40 p-6">
            <h2 className="text-sm font-semibold text-white">
              Generated queries (IntelTechniques-style)
            </h2>
            <ul className="mt-3 max-h-48 list-inside list-disc overflow-y-auto text-xs text-zinc-400">
              {queriesPreview.map((q) => (
                <li key={q} className="break-all py-0.5">
                  {q}
                </li>
              ))}
            </ul>
          </section>
        )}

        {results && (
          <section className="mt-8 rounded-2xl border border-zinc-800 bg-zinc-900/40 p-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="text-sm font-semibold text-white">Results</h2>
              {results.result && (
                <button
                  type="button"
                  onClick={() =>
                    downloadHitsJson({
                      taskId: results.task_id,
                      scanId: results.scan_id,
                      status: results.status,
                      keyword: status?.keyword ?? null,
                      result: results.result,
                    })
                  }
                  className="rounded-lg border border-zinc-600 bg-zinc-800/80 px-3 py-1.5 text-xs font-medium text-zinc-200 transition hover:border-emerald-500/50 hover:bg-zinc-800 hover:text-white"
                >
                  Export hits (JSON)
                </button>
              )}
            </div>
            {results.error && (
              <p className="mt-3 text-sm text-red-300">{results.error}</p>
            )}
            {results.result && (
              <div className="mt-4 space-y-6 text-sm">
                <ResultBlock
                  title="Summary"
                  data={results.result.summary as Record<string, unknown>}
                />
                {(() => {
                  const sup = results.result.supplemental as
                    | Record<string, unknown>
                    | undefined;
                  const gh = sup?.github;
                  if (gh && typeof gh === "object" && gh !== null) {
                    return (
                      <ResultBlock
                        title="GitHub (direct API)"
                        data={gh as Record<string, unknown>}
                      />
                    );
                  }
                  return null;
                })()}
                {(() => {
                  const serp = results.result.serp_broker_search as
                    | Record<string, unknown>
                    | null
                    | undefined;
                  if (serp && typeof serp === "object" && serp.engine) {
                    const eng = String(serp.engine);
                    const title = eng.includes("valueserp")
                      ? "ValueSERP / Google (broker dorks)"
                      : eng.includes("google_custom")
                        ? "Google Custom Search (broker dorks)"
                        : "Bing Web Search (broker dorks)";
                    return (
                      <ResultBlock title={title} data={serp as Record<string, unknown>} />
                    );
                  }
                  return null;
                })()}
                <StringList
                  title="URLs"
                  items={results.result.urls as string[] | undefined}
                />
                <StringList
                  title="Related profiles"
                  items={results.result.related_profiles as string[] | undefined}
                />
                <StringList
                  title="Breach signals"
                  items={results.result.breach_hits as string[] | undefined}
                />
                <OtherFindings
                  items={
                    results.result.other_findings as
                      | Array<Record<string, unknown>>
                      | undefined
                  }
                />
                <p className="text-xs text-zinc-500">
                  Raw SpiderFoot events:{" "}
                  {String(results.result.raw_event_count ?? "—")}
                </p>
              </div>
            )}
          </section>
        )}

        <footer className="mt-12 text-center text-xs text-zinc-600">
          API: {API_BASE}
        </footer>
      </div>
    </div>
  );
}

function downloadHitsJson(args: {
  taskId: string;
  scanId: string;
  status: string;
  keyword: string | null;
  result: Record<string, unknown>;
}) {
  const serp = args.result.serp_broker_search as
    | Record<string, unknown>
    | null
    | undefined;
  const hits = Array.isArray(serp?.hits) ? (serp.hits as unknown[]) : [];
  const safe = args.taskId.replace(/[^a-zA-Z0-9_-]/g, "").slice(0, 36) || "scan";
  const payload = {
    export_version: 1,
    exported_at: new Date().toISOString(),
    task_id: args.taskId,
    scan_id: args.scanId,
    scan_status: args.status,
    keyword: args.keyword,
    hits,
    serp_broker_search: serp ?? null,
    urls: (args.result.urls as string[] | undefined) ?? [],
  };
  const blob = new Blob([JSON.stringify(payload, null, 2)], {
    type: "application/json",
  });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `pi-hits-${safe}.json`;
  a.click();
  URL.revokeObjectURL(url);
}

function formatDuration(totalSeconds: number): string {
  const s = Math.max(0, Math.floor(totalSeconds));
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const sec = s % 60;
  if (h > 0) return `${h}h ${m}m ${sec}s`;
  if (m > 0) return `${m}m ${sec}s`;
  return `${sec}s`;
}

function parseApiDate(value?: string | null): number | null {
  if (!value) return null;
  // Backend timestamps may be UTC without timezone suffix.
  // Treat bare "YYYY-MM-DDTHH:mm:ss" strings as UTC, not local time.
  const hasTimezone = /[zZ]|[+\-]\d{2}:\d{2}$/.test(value);
  const normalized = hasTimezone ? value : `${value}Z`;
  const ms = Date.parse(normalized);
  return Number.isNaN(ms) ? null : ms;
}

function ResultBlock({
  title,
  data,
}: {
  title: string;
  data: Record<string, unknown> | undefined;
}) {
  if (!data || Object.keys(data).length === 0) return null;
  return (
    <div>
      <h3 className="text-xs font-medium uppercase tracking-wide text-zinc-500">
        {title}
      </h3>
      <pre className="mt-2 overflow-x-auto rounded-lg bg-zinc-950 p-3 text-xs text-zinc-300">
        {JSON.stringify(data, null, 2)}
      </pre>
    </div>
  );
}

function StringList({ title, items }: { title: string; items?: string[] }) {
  if (!items?.length) return null;
  return (
    <div>
      <h3 className="text-xs font-medium uppercase tracking-wide text-zinc-500">
        {title}
      </h3>
      <ul className="mt-2 space-y-1 text-zinc-300">
        {items.slice(0, 50).map((u) => (
          <li key={u} className="break-all">
            {u.startsWith("http") ? (
              <a
                href={u}
                className="text-emerald-400/90 hover:underline"
                target="_blank"
                rel="noreferrer"
              >
                {u}
              </a>
            ) : (
              <span className="text-zinc-300">{u}</span>
            )}
          </li>
        ))}
      </ul>
    </div>
  );
}

function OtherFindings({
  items,
}: {
  items?: Array<Record<string, unknown>>;
}) {
  if (!items?.length) return null;
  return (
    <div>
      <h3 className="text-xs font-medium uppercase tracking-wide text-zinc-500">
        Other findings
      </h3>
      <ul className="mt-2 max-h-64 space-y-2 overflow-y-auto text-xs text-zinc-400">
        {items.slice(0, 40).map((row, i) => (
          <li key={i} className="rounded border border-zinc-800/80 bg-zinc-950/50 p-2">
            {JSON.stringify(row)}
          </li>
        ))}
      </ul>
    </div>
  );
}
