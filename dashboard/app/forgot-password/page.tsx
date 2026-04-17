"use client";

import Link from "next/link";
import type { FormEvent } from "react";
import { useState } from "react";
import { AuthShell } from "@/components/auth/AuthShell";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);

  const inputClass =
    "mt-1 w-full rounded-2xl border-0 bg-zinc-950 px-3 py-2.5 text-sm text-zinc-100 outline-none ring-1 ring-zinc-200 transition focus:ring-2 focus:ring-oo-accent";

  function onSubmit(e: FormEvent) {
    e.preventDefault();
    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      setSent(true);
    }, 500);
  }

  return (
    <AuthShell title="Forgot password" subtitle="We’ll email you a link to reset your password.">
      {sent ? (
        <div className="text-center">
          <p className="text-zinc-700">
            If an account exists for <span className="font-medium text-zinc-900">{email}</span>, you will receive reset
            instructions shortly.
          </p>
          <Link
            href="/dashboard/login"
            className="mt-6 inline-block rounded-full bg-zinc-900 px-6 py-2.5 text-sm font-semibold text-white shadow-md hover:bg-black"
          >
            Back to log in
          </Link>
        </div>
      ) : (
        <form onSubmit={onSubmit} className="space-y-5">
          <label className="block">
            <span className="text-sm font-medium text-zinc-700">Email</span>
            <input
              type="email"
              autoComplete="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className={inputClass}
              placeholder="you@example.com"
            />
          </label>
          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-full bg-zinc-900 py-2.5 text-sm font-semibold text-white shadow-md transition hover:bg-black disabled:cursor-not-allowed disabled:opacity-60"
          >
            {loading ? "Sending…" : "Send reset link"}
          </button>
        </form>
      )}
      {!sent ? (
        <p className="mt-6 text-center text-sm text-zinc-600">
          Remember your password?{" "}
          <Link href="/dashboard/login" className="font-semibold text-zinc-900 hover:underline">
            Log in
          </Link>
        </p>
      ) : null}
    </AuthShell>
  );
}
