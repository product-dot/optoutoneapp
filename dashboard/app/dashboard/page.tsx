"use client";

import Link from "next/link";
import type { FormEvent, SVGProps } from "react";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";

import { getAccessToken } from "@/lib/auth";

/**
 * When unset, use same-origin `/api/v1/*` so Next.js can proxy to FastAPI (see `next.config.ts`).
 * Avoids CORS and localhost vs 127.0.0.1 mismatches. Set `NEXT_PUBLIC_API_URL` only if the API is on another host.
 */
const API_BASE = process.env.NEXT_PUBLIC_API_URL?.replace(/\/$/, "") ?? "";

const SCAN_CLIENT_DEBUG = ["1", "true", "yes"].includes(
  (process.env.NEXT_PUBLIC_SCAN_DEBUG || "").toLowerCase()
);

function scanClientTrace(...args: unknown[]) {
  if (!SCAN_CLIENT_DEBUG) return;
  console.info("[pi-scan]", new Date().toISOString(), ...args);
}

function apiFetchUrl(path: string): string {
  const p = path.startsWith("/") ? path : `/${path}`;
  if (API_BASE) return `${API_BASE}${p}`;
  return p;
}

/** Attaches Bearer token when logged in so scans are tied to the session user. */
function authedFetch(input: RequestInfo | URL, init?: RequestInit): Promise<Response> {
  const headers = new Headers(init?.headers);
  const t = getAccessToken();
  if (t) headers.set("Authorization", `Bearer ${t}`);
  return fetch(input, { ...init, headers });
}
const ACTIVE_TASK_STORAGE_KEY = "pi_dashboard_active_task_id";
const PROFILE_STORAGE_KEY = "pi_dashboard_profile";

type KeywordType = "name" | "email" | "phone" | "username" | "address";

type ProfileForm = {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  addressLine: string;
  city: string;
  region: string;
};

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
  /** From API at queue time — true means this run should not use SpiderFoot OSINT. */
  skip_spiderfoot?: boolean | null;
  keyword: string;
  updated_at?: string | null;
  started_at?: string | null;
  partial_result?: Record<string, unknown> | null;
};

type ScanResults = {
  task_id: string;
  scan_id: string;
  status: string;
  result: Record<string, unknown> | null;
  error: string | null;
};

type ExposureRow = {
  id: string;
  website: string;
  exposureRisk: "High" | "Medium" | "Low";
  profileUrl: string | null;
  source: string;
  snippet: string | null;
};

type ExposureTableTab = "relevant" | "irrelevant";

const DEFAULT_PROFILE: ProfileForm = {
  firstName: "",
  lastName: "",
  email: "",
  phone: "",
  addressLine: "",
  city: "",
  region: "",
};

function cx(...parts: Array<string | false | undefined>) {
  return parts.filter(Boolean).join(" ");
}

function IconSearch(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} aria-hidden {...props}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
    </svg>
  );
}

function IconBell(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} aria-hidden {...props}>
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9"
      />
    </svg>
  );
}

function IconHelp(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} aria-hidden {...props}>
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M8.228 9c.549-1.165 2.03-2 3.772-2 2.21 0 4 1.343 4 3 0 1.4-1.278 2.575-3.006 2.907-.542.104-.994.54-.994 1.093m0 3h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
      />
    </svg>
  );
}

function IconArrowUpRight(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} aria-hidden {...props}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M7 17L17 7M17 7h-6M17 7v6" />
    </svg>
  );
}

export default function DashboardPage() {
  const [profile, setProfile] = useState<ProfileForm>(DEFAULT_PROFILE);
  const [keywordType, setKeywordType] = useState<KeywordType>("name");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [taskId, setTaskId] = useState<string | null>(null);
  const [status, setStatus] = useState<ScanStatus | null>(null);
  const [results, setResults] = useState<ScanResults | null>(null);
  const [queriesPreview, setQueriesPreview] = useState<string[] | null>(null);
  const [nowTs, setNowTs] = useState<number>(Date.now());
  const [optOutNotice, setOptOutNotice] = useState<string | null>(null);
  const [exposureTableTab, setExposureTableTab] = useState<ExposureTableTab>("relevant");
  const pollRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const location = [profile.city.trim(), profile.region.trim()]
    .filter(Boolean)
    .join(", ");
  const effectiveKeyword = buildKeywordFromProfile(profile, keywordType);
  const locationForApi = keywordType === "address" ? null : location || null;

  const engineActive =
    loading || status?.status === "pending" || status?.status === "running";

  const resultForTable = useMemo(() => {
    if (results?.result) return results.result;
    if (engineActive && status?.partial_result) return status.partial_result;
    return null;
  }, [engineActive, results?.result, status?.partial_result]);

  const exposureRowsRelevant = useMemo(() => normalizeExposureRows(resultForTable), [resultForTable]);
  const exposureRowsIrrelevant = useMemo(
    () => normalizeIrrelevantRows(resultForTable),
    [resultForTable]
  );
  const exposureRows =
    exposureTableTab === "relevant" ? exposureRowsRelevant : exposureRowsIrrelevant;

  const serpMeta = useMemo(() => {
    const serp = resultForTable?.serp_broker_search as Record<string, unknown> | undefined;
    if (!serp || typeof serp !== "object") return null;
    const rel = serp.relevance as Record<string, unknown> | undefined;
    const errs = Array.isArray(serp.errors) ? (serp.errors as string[]) : [];
    const irr = Array.isArray(serp.hits_irrelevant) ? (serp.hits_irrelevant as unknown[]).length : 0;
    return {
      engine: typeof serp.engine === "string" ? serp.engine : null,
      queriesRun: Array.isArray(serp.queries_run) ? (serp.queries_run as string[]).length : 0,
      hits: Array.isArray(serp.hits) ? (serp.hits as unknown[]).length : 0,
      hitsRaw: typeof serp.hits_raw_count === "number" ? serp.hits_raw_count : null,
      droppedIrrel: typeof rel?.dropped_irrelevant === "number" ? rel.dropped_irrelevant : null,
      droppedDup: typeof rel?.dropped_duplicate === "number" ? rel.dropped_duplicate : null,
      hitsKept: typeof rel?.hits_kept === "number" ? rel.hits_kept : null,
      irrelevantSampleCount: irr,
      firstError: errs[0] ?? null,
    };
  }, [resultForTable]);

  useEffect(() => {
    if (!SCAN_CLIENT_DEBUG) return;
    const r = results?.result;
    scanClientTrace("ui_results_snapshot", {
      taskId,
      pollStatus: status?.status,
      progress: status?.progress,
      resultsStatus: results?.status,
      exposureRowCount: exposureRowsRelevant.length,
      serpMeta,
      resultTopLevelKeys:
        r && typeof r === "object" && !Array.isArray(r) ? Object.keys(r as object) : [],
    });
  }, [taskId, status?.status, status?.progress, results, exposureRowsRelevant.length, serpMeta]);

  const progressPct = Math.max(0, Math.min(100, status?.progress ?? 0));
  const elapsedSeconds = useMemo(() => {
    const started = parseApiDate(status?.started_at);
    if (started === null) return null;
    const isTerminal = status?.status === "completed" || status?.status === "failed";
    const endTs = isTerminal ? parseApiDate(status?.updated_at) ?? nowTs : nowTs;
    return Math.max(0, Math.floor((endTs - started) / 1000));
  }, [nowTs, status?.started_at, status?.status, status?.updated_at]);

  const stopPolling = useCallback(() => {
    if (pollRef.current) {
      clearInterval(pollRef.current);
      pollRef.current = null;
    }
  }, []);

  const fetchResultsWithRetry = useCallback(async (tid: string) => {
    const maxAttempts = 12;
    const baseDelayMs = 350;
    let lastStatus = 0;
    for (let attempt = 1; attempt <= maxAttempts; attempt++) {
      const r = await authedFetch(apiFetchUrl(`/api/v1/scan/${tid}/results`));
      lastStatus = r.status;
      if (r.status === 409) {
        if (attempt === maxAttempts) {
          throw new Error(
            "Results were not ready yet after several tries (server still finalizing). Use Refresh or start a new scan."
          );
        }
        await new Promise((resolve) =>
          setTimeout(resolve, baseDelayMs * Math.min(attempt, 5))
        );
        continue;
      }
      if (!r.ok) throw new Error(await r.text());
      const j = (await r.json()) as ScanResults;
      const res = j.result;
      const rec = res && typeof res === "object" && !Array.isArray(res) ? (res as Record<string, unknown>) : null;
      const serp = rec?.serp_broker_search;
      const serpRec = serp && typeof serp === "object" && !Array.isArray(serp) ? (serp as Record<string, unknown>) : null;
      scanClientTrace("scan_results_GET_ok", {
        status: j.status,
        error: j.error,
        resultKeys: rec ? Object.keys(rec) : [],
        urlCount: Array.isArray(rec?.urls) ? rec.urls.length : 0,
        serpHitsCount: Array.isArray(serpRec?.hits) ? serpRec.hits.length : 0,
        serpHitsRaw: typeof serpRec?.hits_raw_count === "number" ? serpRec.hits_raw_count : null,
      });
      return j;
    }
    throw new Error(
      lastStatus === 409
        ? "Results could not be loaded (scan may still be finishing)."
        : "Unexpected error loading results."
    );
  }, []);

  const startPolling = useCallback(
    (tid: string) => {
      stopPolling();
      const tick = async () => {
        try {
          const r = await authedFetch(apiFetchUrl(`/api/v1/scan/${tid}/status`));
          if (!r.ok) return;
          const s = (await r.json()) as ScanStatus;
          setStatus(s);
          if (s.status === "pending" || s.status === "running") {
            if (s.partial_result) {
              setResults({
                task_id: s.task_id,
                scan_id: s.scan_id,
                status: s.status,
                result: s.partial_result,
                error: null,
              });
            }
          }
          if (s.status === "completed" || s.status === "failed") {
            stopPolling();
            try {
              sessionStorage.removeItem(ACTIVE_TASK_STORAGE_KEY);
            } catch {
              // ignore
            }
            const res = await fetchResultsWithRetry(tid);
            setResults(res);
            setLoading(false);
          }
        } catch (e) {
          setError(formatScanRequestError(e));
          stopPolling();
          setLoading(false);
        }
      };
      void tick();
      pollRef.current = setInterval(tick, 2500);
    },
    [fetchResultsWithRetry, stopPolling]
  );

  useEffect(() => {
    try {
      const raw = localStorage.getItem(PROFILE_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as Partial<ProfileForm>;
        setProfile({ ...DEFAULT_PROFILE, ...parsed });
      }
    } catch {
      // ignore local storage errors
    }
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(PROFILE_STORAGE_KEY, JSON.stringify(profile));
    } catch {
      // ignore local storage errors
    }
  }, [profile]);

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
        const r = await authedFetch(apiFetchUrl(`/api/v1/scan/${tid}/status`));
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
          if (s.partial_result) {
            setResults({
              task_id: s.task_id,
              scan_id: s.scan_id,
              status: s.status,
              result: s.partial_result,
              error: null,
            });
          }
          setLoading(true);
          startPolling(tid);
        } else if (s.status === "completed" || s.status === "failed") {
          setLoading(false);
          const res = await fetchResultsWithRetry(tid);
          if (!cancelled) setResults(res);
          sessionStorage.removeItem(ACTIVE_TASK_STORAGE_KEY);
        }
      } catch (e) {
        if (!cancelled) setError(formatScanRequestError(e));
        try {
          sessionStorage.removeItem(ACTIVE_TASK_STORAGE_KEY);
        } catch {
          // ignore
        }
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [fetchResultsWithRetry, startPolling]);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setResults(null);
    setStatus(null);
    setQueriesPreview(null);
    stopPolling();

    if (!effectiveKeyword) {
      setError(
        keywordType === "address"
          ? "Enter your street address and city or region so we can search for it."
          : "Please complete the profile fields needed for this scan type."
      );
      return;
    }

    setLoading(true);

    try {
      const r = await authedFetch(apiFetchUrl("/api/v1/scan"), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          keyword: effectiveKeyword,
          keyword_type: keywordType,
          location: locationForApi,
        }),
      });

      if (!r.ok) {
        const t = await r.text();
        throw new Error(t || r.statusText);
      }

      const data = (await r.json()) as ScanCreateResponse;
      scanClientTrace("scan_POST_ok", {
        task_id: data.task_id,
        scan_id: data.scan_id,
        generated_query_count: data.generated_queries?.length ?? 0,
        apiBase: API_BASE || "(same-origin /api proxy)",
      });
      try {
        sessionStorage.setItem(ACTIVE_TASK_STORAGE_KEY, data.task_id);
      } catch {
        // ignore
      }
      setTaskId(data.task_id);
      setQueriesPreview(data.generated_queries);
      setStatus({
        task_id: data.task_id,
        scan_id: data.scan_id,
        user_id: data.user_id,
        status: "pending",
        progress: 0,
        message: "Scan queued",
        spiderfoot_scan_id: null,
        spiderfoot_target: null,
        keyword: effectiveKeyword,
        started_at: new Date().toISOString(),
      });
      startPolling(data.task_id);
    } catch (e) {
      setError(formatScanRequestError(e));
      setLoading(false);
    }
  }

  return (
        <div className="flex min-h-0 min-w-0 flex-1 flex-col bg-oo-canvas">
          {/* Top navbar */}
          <header className="sticky top-0 z-20 border-b border-zinc-200 bg-white/95 shadow-sm backdrop-blur">
            <div className="flex flex-col gap-4 px-4 py-3 lg:flex-row lg:items-center lg:gap-6 lg:px-6">
              <div className="relative min-w-0 flex-1">
                <IconSearch className="pointer-events-none absolute left-3.5 top-1/2 h-5 w-5 -translate-y-1/2 text-zinc-400" />
                <input
                  type="search"
                  placeholder="Search data points…"
                  className="w-full rounded-full border border-zinc-200 bg-white py-2.5 pl-11 pr-4 text-sm text-zinc-900 placeholder:text-zinc-400 outline-none ring-oo-accent/30 focus:ring-2"
                  aria-label="Search data points"
                />
              </div>
              <div className="flex flex-wrap items-center justify-end gap-3 sm:gap-4">
                <Link href="#" className="text-sm font-medium text-zinc-600 hover:text-zinc-900">
                  Support
                </Link>
                <Link href="#" className="text-sm font-medium text-zinc-600 hover:text-zinc-900">
                  Privacy Guide
                </Link>
                <button
                  type="button"
                  className="rounded-full p-2 text-zinc-600 transition hover:bg-zinc-100 hover:text-zinc-900"
                  aria-label="Notifications"
                >
                  <IconBell className="h-5 w-5" />
                </button>
                <button
                  type="button"
                  className="rounded-full p-2 text-zinc-600 transition hover:bg-zinc-100 hover:text-zinc-900"
                  aria-label="Help"
                >
                  <IconHelp className="h-5 w-5" />
                </button>
                <div className="flex items-center gap-3 border-l border-zinc-200 pl-4">
                  <span className="hidden text-xs font-bold uppercase tracking-wide text-zinc-700 sm:inline">
                    Basic Plan
                  </span>
                  <span className="text-sm font-medium text-zinc-800">John Doe</span>
                  <div
                    className="h-9 w-9 shrink-0 rounded-full border border-zinc-200 bg-zinc-200"
                    aria-hidden
                  />
                </div>
              </div>
            </div>
          </header>

          <main className="min-w-0 flex-1 space-y-8 px-4 py-8 sm:px-6 lg:px-8">
            {/* Page header */}
            <div className="flex flex-col gap-6 lg:flex-row lg:items-start lg:justify-between">
              <div className="max-w-2xl">
                <h1 className="font-heading text-3xl font-bold tracking-tight text-zinc-900 sm:text-4xl">
                  Personal Information Exposure
                </h1>
                <p className="mt-3 text-base leading-relaxed text-zinc-600 sm:text-lg">
                  Submit your details, start a scan, and review where your information appears—then opt
                  out.
                </p>
              </div>
              <Link
                href="/#pricing"
                className="inline-flex shrink-0 items-center gap-2 self-start rounded-full border-2 border-zinc-900 bg-transparent px-5 py-2.5 text-sm font-semibold text-zinc-900 shadow-sm transition hover:bg-zinc-900 hover:text-white"
              >
                Upgrade Plan
                <IconArrowUpRight className="h-4 w-4" />
              </Link>
            </div>

            <section className="grid gap-6 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)] lg:items-start">
              <form
                onSubmit={onSubmit}
                className="rounded-2xl border border-zinc-200 bg-white p-6 shadow-sm"
              >
                <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                  <div>
                    <h2 className="font-heading text-xl font-bold text-zinc-900 sm:text-2xl">
                      Target Profile Identity
                    </h2>
                    <p className="mt-1 text-sm text-zinc-500">
                      More detail improves scan match accuracy
                    </p>
                  </div>
                  <button
                    type="submit"
                    disabled={loading || !effectiveKeyword}
                    className="inline-flex h-11 shrink-0 items-center justify-center rounded-full bg-oo-accent px-6 text-sm font-semibold text-oo-slate shadow-md transition hover:brightness-95 disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    {loading ? "Scan running…" : "Start Scan"}
                  </button>
                </div>

                <div className="grid gap-4 md:grid-cols-2">
                  {keywordType === "address" ? (
                    <>
                      <div className="md:col-span-2">
                        <InputField
                          label="Street address"
                          value={profile.addressLine}
                          onChange={(value) => setProfile((p) => ({ ...p, addressLine: value }))}
                          placeholder="123 Main Street, Apt 4"
                          required
                        />
                      </div>
                      <InputField
                        label="City"
                        value={profile.city}
                        onChange={(value) => setProfile((p) => ({ ...p, city: value }))}
                        placeholder="Albany"
                      />
                      <InputField
                        label="State / Region"
                        value={profile.region}
                        onChange={(value) => setProfile((p) => ({ ...p, region: value }))}
                        placeholder="New York"
                      />
                      <InputField
                        label="Email"
                        value={profile.email}
                        onChange={(value) => setProfile((p) => ({ ...p, email: value }))}
                        placeholder="you@example.com"
                      />
                      <InputField
                        label="Phone"
                        value={profile.phone}
                        onChange={(value) => setProfile((p) => ({ ...p, phone: value }))}
                        placeholder="+1 555 010 1234"
                      />
                    </>
                  ) : (
                    <>
                      <InputField
                        label="First Name"
                        value={profile.firstName}
                        onChange={(value) => setProfile((p) => ({ ...p, firstName: value }))}
                        placeholder="John"
                        required
                      />
                      <InputField
                        label="Last Name"
                        value={profile.lastName}
                        onChange={(value) => setProfile((p) => ({ ...p, lastName: value }))}
                        placeholder="Doe"
                        required
                      />
                      <InputField
                        label="Email"
                        value={profile.email}
                        onChange={(value) => setProfile((p) => ({ ...p, email: value }))}
                        placeholder="you@example.com"
                      />
                      <InputField
                        label="Phone"
                        value={profile.phone}
                        onChange={(value) => setProfile((p) => ({ ...p, phone: value }))}
                        placeholder="+1 555 010 1234"
                      />
                      <InputField
                        label="City"
                        value={profile.city}
                        onChange={(value) => setProfile((p) => ({ ...p, city: value }))}
                        placeholder="Albany"
                      />
                      <InputField
                        label="State / Region"
                        value={profile.region}
                        onChange={(value) => setProfile((p) => ({ ...p, region: value }))}
                        placeholder="New York"
                      />
                    </>
                  )}
                </div>

                <div className="mt-5">
                  <label className="block">
                    <span className="text-xs font-medium text-zinc-400">Scan target type</span>
                    <select
                      value={keywordType}
                      onChange={(e) => setKeywordType(e.target.value as KeywordType)}
                      className="mt-1.5 w-full rounded-2xl border-0 bg-zinc-50 px-3 py-2.5 text-sm text-zinc-900 outline-none ring-1 ring-zinc-200 transition focus:ring-2 focus:ring-oo-accent"
                    >
                      <option value="name">Name</option>
                      <option value="email">Email</option>
                      <option value="phone">Phone</option>
                      <option value="username">Username</option>
                      <option value="address">Address</option>
                    </select>
                  </label>
                </div>

                <p className="mt-5 text-sm text-zinc-400">
                  Active keyword:{" "}
                  <span className="font-medium text-zinc-900">
                    {effectiveKeyword || "Complete profile fields"}
                  </span>
                </p>
              </form>

              <div className="flex flex-col rounded-2xl border border-zinc-200 bg-white p-6 shadow-lg">
                <div className="flex items-center justify-between gap-2">
                  <h2 className="font-heading text-lg font-bold text-zinc-900">Scan Status</h2>
                  {engineActive ? (
                    <span className="inline-flex items-center gap-2 rounded-full bg-oo-accent/25 px-3 py-1 text-xs font-semibold uppercase tracking-wide text-oo-slate">
                      <span className="h-2 w-2 animate-pulse rounded-full bg-oo-accent" aria-hidden />
                      Scanning
                    </span>
                  ) : (
                    <span className="rounded-full bg-zinc-100 px-3 py-1 text-xs font-semibold uppercase tracking-wide text-zinc-600">
                      Idle
                    </span>
                  )}
                </div>

                <div className="mt-6 flex items-baseline gap-2">
                  <span className="text-4xl font-bold tabular-nums text-zinc-900">{progressPct}</span>
                  <span className="text-lg font-medium text-zinc-500">%</span>
                  <span className="text-sm text-zinc-500">complete</span>
                </div>
                <div className="mt-4 h-2.5 w-full overflow-hidden rounded-full bg-zinc-100">
                  <div
                    className="h-full rounded-full bg-oo-accent transition-all duration-700"
                    style={{ width: `${progressPct}%` }}
                  />
                </div>

                <dl className="mt-6 space-y-3 text-sm">
                  <StatusLine
                    variant="light"
                    label="State"
                    value={formatStatusLabel(status?.status)}
                  />
                  <StatusLine
                    variant="light"
                    label="Elapsed"
                    value={
                      elapsedSeconds !== null
                        ? formatDuration(elapsedSeconds)
                        : "-"
                    }
                  />
                  <StatusLine variant="light" label="Task ID" value={taskId ?? "-"} mono />
                </dl>
                {status?.message && (
                  <p className="mt-4 rounded-2xl bg-zinc-50 px-3 py-2 text-xs text-zinc-700">
                    {status.message}
                  </p>
                )}
              </div>
            </section>

            {optOutNotice && (
              <div className="rounded-2xl border border-oo-accent/40 bg-oo-accent/10 px-4 py-3 text-sm text-zinc-900 shadow-sm">
                {optOutNotice}
              </div>
            )}

            {error && (
              <div className="rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-900 shadow-sm">
                {error}
              </div>
            )}

            <section>
              <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                <div>
                  <h2 className="font-heading text-2xl font-bold text-zinc-900 sm:text-3xl">
                    Websites exposing personal information
                  </h2>
                  <p className="mt-2 max-w-2xl text-sm text-zinc-600 sm:text-base">
                    Review scan results and trigger opt-out requests when you are ready.
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    className="text-sm font-semibold text-zinc-700 underline-offset-4 hover:underline"
                  >
                    Download Report
                  </button>
                  <button
                    type="button"
                    onClick={() => window.location.reload()}
                    className="text-sm font-semibold text-zinc-700 underline-offset-4 hover:underline"
                  >
                    Refresh List
                  </button>
                </div>
              </div>

              <div className="mb-4 rounded-2xl border border-zinc-200 bg-white p-4 text-sm text-zinc-700 shadow-sm">
                <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wide text-zinc-500">Scan telemetry</p>
                    <p className="mt-1 text-sm text-zinc-700">
                      {engineActive ? "Live updates while the scan is running." : "Final scan summary."}
                    </p>
                  </div>
                  <div className="text-xs text-zinc-600 sm:text-right">
                    <p>
                      <span className="font-semibold text-zinc-800">State:</span>{" "}
                      {status?.status ? formatStatusLabel(status.status) : "Idle"}
                    </p>
                    {typeof resultForTable?.raw_event_count === "number" ? (
                      <p className="mt-1">
                        <span className="font-semibold text-zinc-800">SpiderFoot events (raw):</span>{" "}
                        {String(resultForTable.raw_event_count)}
                      </p>
                    ) : null}
                    {Array.isArray(resultForTable?.urls) ? (
                      <p className="mt-1">
                        <span className="font-semibold text-zinc-800">URLs in preview/final payload:</span>{" "}
                        {(resultForTable.urls as unknown[]).length}
                      </p>
                    ) : null}
                  </div>
                </div>

                {serpMeta ? (
                  <div className="mt-3 grid gap-2 rounded-2xl bg-zinc-50 px-3 py-3 text-xs text-zinc-700 sm:grid-cols-2">
                    <p>
                      <span className="font-semibold text-zinc-800">SERP engine:</span>{" "}
                      {serpMeta.engine ?? "unknown"}
                    </p>
                    <p>
                      <span className="font-semibold text-zinc-800">Queries run:</span> {serpMeta.queriesRun}
                    </p>
                    <p>
                      <span className="font-semibold text-zinc-800">Hits (kept):</span> {serpMeta.hits}
                      {serpMeta.hitsRaw !== null ? (
                        <span className="text-zinc-500"> (raw {serpMeta.hitsRaw})</span>
                      ) : null}
                    </p>
                    <p>
                      <span className="font-semibold text-zinc-800">Filtered out (irrelevant):</span>{" "}
                      {serpMeta.droppedIrrel ?? "—"}
                    </p>
                    {serpMeta.firstError ? (
                      <p className="sm:col-span-2">
                        <span className="font-semibold text-zinc-800">SERP error:</span>{" "}
                        <span className="break-words">{serpMeta.firstError}</span>
                      </p>
                    ) : null}
                  </div>
                ) : (
                  <p className="mt-3 text-xs text-zinc-600">
                    {engineActive
                      ? status?.skip_spiderfoot === true
                        ? "SERP-only scan: broker dorks run via Serper (no SpiderFoot). SERP metadata will appear when the worker finishes."
                        : Boolean(resultForTable?.live_preview)
                          ? "SpiderFoot live preview is updating in Mongo. Broker SERP metadata typically appears after SpiderFoot finishes (unless SERP-only mode)."
                          : "Waiting for SERP enrichment metadata (Serper runs after SpiderFoot completes, unless you’re in SERP-only mode)."
                      : "No SERP metadata was attached to this scan result."}
                  </p>
                )}

                {Boolean(resultForTable?.live_preview) ? (
                  <p className="mt-3 text-xs text-zinc-600">
                    <span className="font-semibold text-zinc-800">Note:</span>{" "}
                    {(resultForTable?.live_preview as Record<string, unknown>)?.preview_note
                      ? String((resultForTable?.live_preview as Record<string, unknown>).preview_note)
                      : "Live preview may change until the scan finishes."}
                  </p>
                ) : null}
              </div>

              <div className="overflow-hidden rounded-2xl border border-zinc-200 bg-white shadow-sm">
                <div className="flex flex-col gap-3 border-b border-zinc-200 px-5 py-4 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between">
                  <div className="flex flex-wrap gap-2" role="tablist" aria-label="Exposure results">
                    <button
                      type="button"
                      role="tab"
                      aria-selected={exposureTableTab === "relevant"}
                      className={cx(
                        "rounded-full px-4 py-2 text-sm font-semibold transition",
                        exposureTableTab === "relevant"
                          ? "bg-oo-slate text-white"
                          : "bg-zinc-100 text-zinc-700 hover:bg-zinc-200"
                      )}
                      onClick={() => setExposureTableTab("relevant")}
                    >
                      Relevant{" "}
                      <span className="opacity-80">({exposureRowsRelevant.length})</span>
                    </button>
                    <button
                      type="button"
                      role="tab"
                      aria-selected={exposureTableTab === "irrelevant"}
                      className={cx(
                        "rounded-full px-4 py-2 text-sm font-semibold transition",
                        exposureTableTab === "irrelevant"
                          ? "bg-oo-slate text-white"
                          : "bg-zinc-100 text-zinc-700 hover:bg-zinc-200"
                      )}
                      onClick={() => setExposureTableTab("irrelevant")}
                    >
                      Irrelevant{" "}
                      <span className="opacity-80">
                        ({serpMeta?.droppedIrrel ?? exposureRowsIrrelevant.length})
                      </span>
                    </button>
                  </div>
                  <p className="text-sm text-zinc-700">
                    <span className="font-bold text-zinc-900">{exposureRows.length}</span>{" "}
                    {exposureTableTab === "relevant"
                      ? exposureRows.length === 1
                        ? "finding"
                        : "findings"
                      : exposureRows.length === 1
                        ? "filtered hit"
                        : "filtered hits"}
                  </p>
                </div>
                {exposureTableTab === "irrelevant" &&
                serpMeta &&
                typeof serpMeta.droppedIrrel === "number" &&
                serpMeta.irrelevantSampleCount > 0 &&
                serpMeta.droppedIrrel > serpMeta.irrelevantSampleCount ? (
                  <p className="border-b border-zinc-200 px-5 py-2 text-xs text-zinc-500">
                    Showing {serpMeta.irrelevantSampleCount} of {serpMeta.droppedIrrel} results
                    filtered as not matching your keyword (sample cap).
                  </p>
                ) : null}

                {results?.error && (
                  <p className="border-b border-zinc-200 px-5 py-3 text-sm text-red-800">
                    {results.error}
                  </p>
                )}

                <div className="overflow-x-auto">
                  <table className="min-w-full text-sm">
                    <thead className="bg-zinc-50 text-left text-xs font-bold uppercase tracking-wide text-zinc-600">
                      <tr>
                        <th className="px-5 py-3">Website</th>
                        <th className="px-5 py-3">Risk</th>
                        <th className="px-5 py-3">Profile Link</th>
                        <th className="px-5 py-3">Source</th>
                        <th className="px-5 py-3">Action</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-zinc-200">
                      {exposureRows.length === 0 ? (
                        <tr>
                          <td colSpan={5} className="px-5 py-12 text-center text-sm text-zinc-600">
                            {exposureTableTab === "irrelevant"
                              ? emptyIrrelevantTableMessage({
                                  results,
                                  resultView: resultForTable,
                                  engineActive,
                                })
                              : emptyScanTableMessage({
                                  loading,
                                  results,
                                  exposureRowsLength: exposureRowsRelevant.length,
                                  resultView: resultForTable,
                                  engineActive,
                                })}
                          </td>
                        </tr>
                      ) : (
                        exposureRows.map((row) => (
                          <tr key={row.id} className="hover:bg-zinc-50/80">
                            <td className="px-5 py-3">
                              <p className="font-semibold text-zinc-900">{row.website}</p>
                              {row.snippet && (
                                <p className="mt-1 max-w-xl truncate text-xs text-zinc-500">
                                  {row.snippet}
                                </p>
                              )}
                            </td>
                            <td className="px-5 py-3">
                              <RiskPill risk={row.exposureRisk} />
                            </td>
                            <td className="px-5 py-3">
                              {row.profileUrl ? (
                                <a
                                  href={row.profileUrl}
                                  target="_blank"
                                  rel="noreferrer"
                                  className="font-medium text-oo-blue underline-offset-2 hover:underline"
                                >
                                  View
                                </a>
                              ) : (
                                <span className="text-zinc-500">-</span>
                              )}
                            </td>
                            <td className="px-5 py-3 text-zinc-700">{row.source}</td>
                            <td className="px-5 py-3">
                              <button
                                type="button"
                                className="rounded-full border border-oo-slate bg-oo-slate px-4 py-1.5 text-xs font-semibold text-white transition hover:bg-zinc-800"
                                onClick={() => {
                                  setOptOutNotice(
                                    `Opt-out started for ${row.website}. You’ll get updates when the request completes.`
                                  );
                                }}
                              >
                                Request Removal
                              </button>
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>

                {exposureRows.length > 0 && exposureTableTab === "relevant" && (
                  <div className="border-t border-zinc-200 px-5 py-4 text-center">
                    <button
                      type="button"
                      className="text-sm font-semibold text-zinc-700 hover:text-zinc-900 hover:underline"
                    >
                      View all {exposureRows.length} exposed platforms
                    </button>
                  </div>
                )}
              </div>
            </section>

            {queriesPreview && queriesPreview.length > 0 && (
              <details className="rounded-2xl border border-zinc-200 bg-white p-6 shadow-sm">
                <summary className="cursor-pointer font-heading text-lg font-semibold text-zinc-900">
                  Generated scan queries
                </summary>
                <p className="mb-4 mt-4 text-sm text-zinc-600">Queries generated for this scan.</p>
                <ul className="max-h-48 list-inside list-disc overflow-y-auto text-sm text-zinc-700">
                  {queriesPreview.map((q) => (
                    <li key={q} className="break-all py-0.5">
                      {q}
                    </li>
                  ))}
                </ul>
              </details>
            )}
          </main>
        </div>
  );
}

function formatStatusLabel(status?: string | null): string {
  if (!status) return "Idle";
  const s = status.trim();
  if (!s) return "Idle";
  return s.charAt(0).toUpperCase() + s.slice(1);
}

function InputField({
  label,
  value,
  onChange,
  placeholder,
  required = false,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder: string;
  required?: boolean;
}) {
  return (
    <label className="block">
      <span className="text-xs font-medium text-zinc-600">
        {label}
        {required ? " *" : ""}
      </span>
      <input
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="mt-1.5 w-full rounded-2xl border-0 bg-zinc-50 px-3 py-2.5 text-sm text-zinc-900 outline-none ring-1 ring-zinc-200 transition placeholder:text-zinc-400 focus:ring-2 focus:ring-oo-accent"
      />
    </label>
  );
}

function StatusLine({
  label,
  value,
  mono = false,
  variant = "light",
}: {
  label: string;
  value: string;
  mono?: boolean;
  variant?: "light" | "dark";
}) {
  const isDark = variant === "dark";
  return (
    <div className="flex items-center justify-between gap-3">
      <dt className={isDark ? "text-zinc-400" : "text-zinc-600"}>{label}</dt>
      <dd
        className={cx(
          mono ? "font-mono text-xs" : "font-medium",
          isDark ? "text-white" : "text-zinc-900"
        )}
      >
        {value}
      </dd>
    </div>
  );
}

function RiskPill({ risk }: { risk: ExposureRow["exposureRisk"] }) {
  const classes =
    risk === "High"
      ? "bg-red-600 text-white ring-1 ring-red-600"
      : risk === "Medium"
        ? "bg-amber-100 text-amber-900 ring-1 ring-amber-200"
        : "border border-dashed border-zinc-300 bg-zinc-100 text-zinc-600";
  return (
    <span className={cx("rounded-full px-2.5 py-1 text-xs font-semibold", classes)}>
      {risk} risk
    </span>
  );
}

function buildKeywordFromProfile(profile: ProfileForm, keywordType: KeywordType): string {
  if (keywordType === "name") {
    return `${profile.firstName.trim()} ${profile.lastName.trim()}`.trim();
  }
  if (keywordType === "email") return profile.email.trim();
  if (keywordType === "phone") return profile.phone.trim();
  if (keywordType === "address") {
    const parts = [profile.addressLine.trim(), profile.city.trim(), profile.region.trim()].filter(
      Boolean
    );
    return parts.join(", ");
  }
  const email = profile.email.trim();
  if (!email.includes("@")) return "";
  return email.split("@")[0];
}

function formatScanRequestError(err: unknown): string {
  const raw = err instanceof Error ? err.message : String(err);
  const lower = raw.toLowerCase();
  if (raw === "Failed to fetch" || lower.includes("networkerror") || lower.includes("load failed")) {
    const where = API_BASE || "the backend (via Next.js proxy; Docker API is usually on port 8001)";
    return `Cannot reach ${where}. Start the API (host: \`cd backend && uvicorn main:app --reload --host 0.0.0.0 --port 8000\`, or Docker: \`docker compose up -d\` then BACKEND_URL=http://127.0.0.1:8001). If the API runs elsewhere, set NEXT_PUBLIC_API_URL and BACKEND_URL in dashboard/.env.local.`;
  }
  return raw;
}

function emptyIrrelevantTableMessage({
  results,
  resultView,
  engineActive,
}: {
  results: ScanResults | null;
  resultView: Record<string, unknown> | null;
  engineActive: boolean;
}): string {
  if (!results) return "No results yet. Submit details and start a scan.";

  const view = (resultView ?? results.result) as Record<string, unknown> | null | undefined;
  const serp = view?.serp_broker_search as Record<string, unknown> | undefined;
  const rel = serp?.relevance as Record<string, unknown> | undefined;
  const droppedTotal =
    typeof rel?.dropped_irrelevant === "number" ? rel.dropped_irrelevant : null;
  const sample =
    Array.isArray(serp?.hits_irrelevant) && serp.hits_irrelevant.length > 0;

  if (!serp || typeof serp.engine !== "string" || serp.engine === "none") {
    return "Broker relevance filtering did not run for this scan (no SERP enrichment), so there are no irrelevant samples to show.";
  }

  if (engineActive && droppedTotal === 0) {
    return "Scan in progress. Irrelevant broker hits will appear here after SERP filtering completes.";
  }

  if (!sample && droppedTotal !== null && droppedTotal > 0) {
    return "This scan was saved before irrelevant hits were stored. Run a new scan to see filtered URLs in this tab.";
  }

  if (droppedTotal === 0) {
    return "No broker results were filtered out as irrelevant for this scan (keyword matched title, snippet, or URL for every organic hit), or SERP returned no organic results.";
  }

  return "No irrelevant samples to display.";
}

function emptyScanTableMessage({
  loading,
  results,
  exposureRowsLength,
  resultView,
  engineActive,
}: {
  loading: boolean;
  results: ScanResults | null;
  exposureRowsLength: number;
  resultView: Record<string, unknown> | null;
  engineActive: boolean;
}): string {
  if (!results) return "No results yet. Submit details and start a scan.";

  const view = (resultView ?? results.result) as Record<string, unknown> | null | undefined;
  const serp = view?.serp_broker_search as Record<string, unknown> | undefined;
  const urls = Array.isArray(view?.urls) ? (view?.urls as unknown[]) : [];
  const livePreview = Boolean(view?.live_preview);
  const rawEvents =
    typeof view?.raw_event_count === "number" ? (view.raw_event_count as number) : null;

  if (loading && exposureRowsLength === 0) {
    if (livePreview && urls.length === 0) {
      return rawEvents !== null
        ? `Live preview is active, but no extractable http(s) URLs yet (SpiderFoot raw events: ${rawEvents}). This can happen early in a scan.`
        : "Live preview is active, waiting for SpiderFoot events to include extractable URLs…";
    }
    return "Scan in progress. The table will populate as soon as we have URLs or broker SERP hits to display.";
  }

  if (engineActive && exposureRowsLength === 0) {
    if (livePreview) {
      return `Live preview: collected ${urls.length} URL(s) so far from SpiderFoot events. Broker SERP hits will usually appear after SpiderFoot completes.`;
    }
    if (serp) {
      const rel = serp.relevance as Record<string, unknown> | undefined;
      const droppedIrrel =
        typeof rel?.dropped_irrelevant === "number" ? rel.dropped_irrelevant : null;
      const hits = Array.isArray(serp.hits) ? (serp.hits as unknown[]).length : 0;
      const errs = Array.isArray(serp.errors) ? (serp.errors as string[]) : [];
      if (hits === 0) {
        return (
          "SERP is running, but no broker hits are in the merged table yet. " +
          (droppedIrrel !== null && droppedIrrel > 0
            ? `${droppedIrrel} hit(s) were filtered as not clearly matching your keyword in title/snippet/URL. `
            : "") +
          (errs.length ? `SERP details: ${errs[0].slice(0, 240)}` : "")
        );
      }
    }
    return "Scan in progress. The table will populate as soon as we have URLs or broker SERP hits to display.";
  }

  if (results.status === "completed" && exposureRowsLength === 0) {
    const rel = serp?.relevance as Record<string, unknown> | undefined;
    const droppedIrrel =
      typeof rel?.dropped_irrelevant === "number" ? rel.dropped_irrelevant : null;
    const errs = Array.isArray(serp?.errors) ? (serp.errors as string[]) : [];

    if (!serp) {
      return (
        "Scan finished, but this table is empty and no SERP metadata was attached to the scan result. " +
        "That usually means the worker could not run Serper enrichment for this run (check API/worker logs), " +
        "or the scan result payload was not finalized as expected."
      );
    }

    const engine = typeof serp.engine === "string" ? serp.engine : "";
    if (engine === "none" && errs.length) {
      return (
        "Scan finished, but the Celery worker had no SERP API credentials, so broker searches did not run. " +
        `Worker message: ${errs[0].slice(0, 400)}`
      );
    }

    const hits = Array.isArray(serp.hits) ? (serp.hits as unknown[]).length : 0;
    const hitsRaw = typeof serp.hits_raw_count === "number" ? serp.hits_raw_count : null;

    if (hitsRaw !== null && hitsRaw > 0 && hits === 0) {
      return (
        `Scan finished. Serper returned ${hitsRaw} raw organic result(s), but after keyword relevance filtering, ` +
        `0 broker hits remained in the merged table. ` +
        (droppedIrrel !== null ? `${droppedIrrel} were dropped as irrelevant. ` : "") +
        (errs.length ? `SERP details: ${errs[0].slice(0, 240)}` : "")
      );
    }

    const base =
      "Scan finished, but nothing appears in this table. Common reasons: Serper returned no organic results for your dorks; ";
    if (droppedIrrel !== null && droppedIrrel > 0) {
      return (
        base +
        `${droppedIrrel} result(s) were filtered because your keyword did not match the title, snippet, or URL closely enough (matching was relaxed server-side—try another scan). ` +
        (errs.length ? `Details: ${errs[0].slice(0, 240)}` : "")
      );
    }
    return (
      base +
      "or SpiderFoot produced no URLs that were merged here. " +
      (errs.length ? `SERP: ${errs[0].slice(0, 240)}` : "")
    );
  }
  if (results.status === "failed") {
    return results.error || "Scan failed. Check the error message above.";
  }
  return "No results yet. Submit details and start a scan.";
}

function normalizeExposureRows(result: Record<string, unknown> | null): ExposureRow[] {
  if (!result) return [];

  const rows: ExposureRow[] = [];
  const seen = new Set<string>();
  const pushRow = (row: ExposureRow) => {
    if (seen.has(row.id)) return;
    seen.add(row.id);
    rows.push(row);
  };

  const serp = result.serp_broker_search as Record<string, unknown> | undefined;
  const hits = Array.isArray(serp?.hits)
    ? (serp.hits as Array<Record<string, unknown>>)
    : [];
  hits.forEach((hit, index) => {
    const url = asString(hit.url) ?? asString(hit.link);
    const title = asString(hit.title) ?? "Unknown site";
    const website = extractDomain(url) ?? title;
    pushRow({
      id: `${website}-${url ?? index}`,
      website,
      exposureRisk: inferRiskFromUrl(url),
      profileUrl: url,
      source: "Broker dork scan",
      snippet: asString(hit.snippet) ?? asString(hit.description),
    });
  });

  const urls = Array.isArray(result.urls) ? (result.urls as string[]) : [];
  urls.slice(0, 200).forEach((url, index) => {
    const website = extractDomain(url) ?? "Unknown";
    pushRow({
      id: `url-${website}-${url}-${index}`,
      website,
      exposureRisk: inferRiskFromUrl(url),
      profileUrl: url,
      source: "SpiderFoot",
      snippet: null,
    });
  });

  return rows.slice(0, 250);
}

function normalizeIrrelevantRows(result: Record<string, unknown> | null): ExposureRow[] {
  if (!result) return [];

  const serp = result.serp_broker_search as Record<string, unknown> | undefined;
  const hits = Array.isArray(serp?.hits_irrelevant)
    ? (serp.hits_irrelevant as Array<Record<string, unknown>>)
    : [];

  const rows: ExposureRow[] = [];
  const seen = new Set<string>();
  const pushRow = (row: ExposureRow) => {
    if (seen.has(row.id)) return;
    seen.add(row.id);
    rows.push(row);
  };

  hits.forEach((hit, index) => {
    const url = asString(hit.url) ?? asString(hit.link);
    const title = asString(hit.title) ?? "Unknown site";
    const website = extractDomain(url) ?? title;
    pushRow({
      id: `irrel-${website}-${url ?? index}`,
      website,
      exposureRisk: inferRiskFromUrl(url),
      profileUrl: url,
      source: "Filtered (keyword mismatch)",
      snippet: asString(hit.snippet) ?? asString(hit.description),
    });
  });

  return rows.slice(0, 250);
}

function inferRiskFromUrl(url: string | null): ExposureRow["exposureRisk"] {
  if (!url) return "Low";
  const lowered = url.toLowerCase();
  if (
    lowered.includes("whitepages") ||
    lowered.includes("spokeo") ||
    lowered.includes("intelius") ||
    lowered.includes("beenverified") ||
    lowered.includes("truepeoplesearch")
  ) {
    return "High";
  }
  if (lowered.includes("people") || lowered.includes("directory") || lowered.includes("search")) {
    return "Medium";
  }
  return "Low";
}

function extractDomain(url: string | null): string | null {
  if (!url) return null;
  try {
    const u = new URL(url.startsWith("http") ? url : `https://${url}`);
    return u.hostname.replace(/^www\./, "");
  } catch {
    return null;
  }
}

function asString(value: unknown): string | null {
  return typeof value === "string" && value.trim() ? value : null;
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
  const hasTimezone = /[zZ]|[+\-]\d{2}:\d{2}$/.test(value);
  const normalized = hasTimezone ? value : `${value}Z`;
  const ms = Date.parse(normalized);
  return Number.isNaN(ms) ? null : ms;
}
