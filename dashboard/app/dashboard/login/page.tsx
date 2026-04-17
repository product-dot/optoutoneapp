"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { type FormEvent, useState } from "react";

import { AuthShell } from "@/components/auth/AuthShell";
import { useAuth } from "@/contexts/AuthContext";

const API_BASE = process.env.NEXT_PUBLIC_API_URL?.replace(/\/$/, "") ?? "";

function api(path: string): string {
  const p = path.startsWith("/") ? path : `/${path}`;
  return API_BASE ? `${API_BASE}${p}` : p;
}

const inputClass =
  "mt-1.5 w-full rounded-2xl border border-zinc-200 bg-white px-3 py-2.5 text-sm text-zinc-900 outline-none ring-1 ring-zinc-200 transition placeholder:text-zinc-400 focus:ring-2 focus:ring-oo-accent";

export default function DashboardLoginPage() {
  const router = useRouter();
  const { setSessionToken, refresh } = useAuth();
  const [mode, setMode] = useState<"login" | "register">("login");
  const [email, setEmail] = useState("");
  const [displayName, setDisplayName] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      if (mode === "register") {
        const r = await fetch(api("/api/v1/auth/register"), {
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
      } else {
        const r = await fetch(api("/api/v1/auth/login"), {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email: email.trim() }),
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
      }
      await refresh();
      router.replace("/dashboard");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setLoading(false);
    }
  }

  return (
    <AuthShell
      title={mode === "register" ? "Create account" : "Log in"}
      subtitle={
        mode === "register"
          ? "Create your household. You can invite up to five members afterward (six seats total: you plus five members)."
          : "Sign in with the email you registered."
      }
    >
      <div className="mb-6 flex gap-2 rounded-2xl bg-zinc-100 p-1">
        <button
          type="button"
          className={`flex-1 rounded-2xl py-2 text-sm font-semibold transition ${
            mode === "login" ? "bg-oo-accent text-zinc-900 shadow-sm" : "text-zinc-600"
          }`}
          onClick={() => setMode("login")}
        >
          Log in
        </button>
        <button
          type="button"
          className={`flex-1 rounded-2xl py-2 text-sm font-semibold transition ${
            mode === "register" ? "bg-oo-accent text-zinc-900 shadow-sm" : "text-zinc-600"
          }`}
          onClick={() => setMode("register")}
        >
          Register
        </button>
      </div>

      <form onSubmit={onSubmit} className="space-y-4">
        {mode === "register" && (
          <label className="block text-sm">
            <span className="font-medium text-zinc-700">Your name</span>
            <input
              type="text"
              required
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
              className={inputClass}
              placeholder="Jane Doe"
              autoComplete="name"
            />
          </label>
        )}
        <label className="block text-sm">
          <span className="font-medium text-zinc-700">Email</span>
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className={inputClass}
            placeholder="you@example.com"
            autoComplete="email"
          />
        </label>

        {error && (
          <p className="rounded-2xl border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-800">{error}</p>
        )}

        <button
          type="submit"
          disabled={loading}
          className="w-full rounded-full bg-oo-accent py-3 text-sm font-semibold text-zinc-900 shadow-sm transition hover:brightness-95 disabled:opacity-60"
        >
          {loading ? "Please wait…" : mode === "register" ? "Create account" : "Continue"}
        </button>
      </form>

      <p className="mt-6 text-center text-sm text-zinc-600">
        New here?{" "}
        <Link href="/signup" className="font-medium text-zinc-900 underline-offset-2 hover:underline">
          View plans &amp; sign up
        </Link>
      </p>
    </AuthShell>
  );
}
