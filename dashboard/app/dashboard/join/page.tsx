"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { type FormEvent, Suspense, useEffect, useState } from "react";

import { useAuth } from "@/contexts/AuthContext";

const API_BASE = process.env.NEXT_PUBLIC_API_URL?.replace(/\/$/, "") ?? "";

function api(path: string): string {
  const p = path.startsWith("/") ? path : `/${path}`;
  return API_BASE ? `${API_BASE}${p}` : p;
}

function JoinInner() {
  const router = useRouter();
  const params = useSearchParams();
  const token = params.get("token") || "";
  const { setSessionToken, refresh } = useAuth();

  const [inviteMeta, setInviteMeta] = useState<{
    valid: boolean;
    expires_at: string;
    invited_email: string | null;
    owner_display_name: string;
  } | null>(null);
  const [loadErr, setLoadErr] = useState<string | null>(null);
  const [email, setEmail] = useState("");
  const [displayName, setDisplayName] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!token) {
      setLoadErr("Missing invite token. Ask the plan owner for a new link.");
      return;
    }
    (async () => {
      try {
        const r = await fetch(api(`/api/v1/invites/${encodeURIComponent(token)}`));
        if (!r.ok) {
          const t = await r.text();
          throw new Error(t || r.statusText);
        }
        const data = (await r.json()) as {
          valid: boolean;
          expires_at: string;
          invited_email: string | null;
          owner_display_name: string;
        };
        setInviteMeta(data);
        if (data.invited_email) setEmail(data.invited_email);
      } catch (e) {
        setLoadErr(e instanceof Error ? e.message : "Invalid or expired invite");
      }
    })();
  }, [token]);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    if (!token) return;
    setError(null);
    setLoading(true);
    try {
      const r = await fetch(api(`/api/v1/invites/${encodeURIComponent(token)}/accept`), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: email.trim(),
          display_name: displayName.trim(),
        }),
      });
      if (!r.ok) {
        const t = await r.text();
        throw new Error(t || r.statusText);
      }
      const data = (await r.json()) as {
        access_token: string;
        user: {
          user_id: string;
          email: string;
          display_name: string;
          role: "owner" | "member";
          household_id: string | null;
        };
      };
      setSessionToken(data.access_token, data.user);
      await refresh();
      router.replace("/dashboard");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not join");
    } finally {
      setLoading(false);
    }
  }

  if (!token || loadErr) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-oo-canvas px-4 py-12">
        <div className="max-w-md rounded-3xl border border-zinc-200 bg-white p-8 text-center shadow-sm">
          <p className="text-sm text-red-700">{loadErr || "No token"}</p>
          <Link href="/dashboard/login" className="mt-4 inline-block text-sm font-medium text-zinc-900 underline">
            Go to log in
          </Link>
        </div>
      </div>
    );
  }

  if (!inviteMeta) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-oo-canvas text-sm text-zinc-600">
        Checking invite…
      </div>
    );
  }

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-oo-canvas px-4 py-12">
      <div className="w-full max-w-md rounded-3xl border border-zinc-200 bg-white p-8 shadow-sm">
        <h1 className="font-heading text-2xl font-bold text-zinc-900">Join family plan</h1>
        <p className="mt-2 text-sm text-zinc-600">
          <span className="font-medium text-zinc-900">{inviteMeta.owner_display_name}</span> invited you. Invites expire
          after 24 hours.
        </p>
        <p className="mt-2 text-xs text-zinc-500">Expires: {new Date(inviteMeta.expires_at).toLocaleString()}</p>

        <form onSubmit={onSubmit} className="mt-8 space-y-5">
          <label className="block text-sm">
            <span className="font-medium text-zinc-700">Your name</span>
            <input
              type="text"
              required
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
              className="mt-1.5 w-full rounded-2xl border border-zinc-200 bg-white px-3 py-2.5 text-zinc-900 outline-none ring-1 ring-zinc-200 focus:ring-2 focus:ring-oo-accent"
              placeholder="John Doe"
            />
          </label>
          <label className="block text-sm">
            <span className="font-medium text-zinc-700">Email (must match invite)</span>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              disabled={Boolean(inviteMeta.invited_email)}
              className="mt-1.5 w-full rounded-2xl border border-zinc-200 bg-white px-3 py-2.5 text-zinc-900 outline-none ring-1 ring-zinc-200 focus:ring-2 focus:ring-oo-accent disabled:bg-zinc-100"
            />
          </label>

          {error && (
            <p className="rounded-2xl border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-800">{error}</p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-2xl bg-zinc-900 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-zinc-800 disabled:opacity-60"
          >
            {loading ? "Joining…" : "Accept invite"}
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-zinc-600">
          <Link href="/dashboard/login" className="font-medium text-zinc-900 underline-offset-2 hover:underline">
            Log in instead
          </Link>
        </p>
      </div>
    </div>
  );
}

export default function JoinPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-oo-canvas text-sm text-zinc-600">
          Loading…
        </div>
      }
    >
      <JoinInner />
    </Suspense>
  );
}
