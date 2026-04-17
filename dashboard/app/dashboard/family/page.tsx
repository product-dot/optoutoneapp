"use client";

import { type FormEvent, useCallback, useEffect, useState } from "react";

import { useAuth } from "@/contexts/AuthContext";
import { getAccessToken } from "@/lib/auth";

const API_BASE = process.env.NEXT_PUBLIC_API_URL?.replace(/\/$/, "") ?? "";

function api(path: string): string {
  const p = path.startsWith("/") ? path : `/${path}`;
  return API_BASE ? `${API_BASE}${p}` : p;
}

type Member = {
  user_id: string;
  email: string;
  display_name: string;
  role: "owner" | "member";
};

type PendingInvite = {
  invite_id: string;
  invited_email: string | null;
  expires_at: string;
  token: string;
};

export default function FamilyPage() {
  const { user } = useAuth();
  const [members, setMembers] = useState<Member[]>([]);
  const [invites, setInvites] = useState<PendingInvite[]>([]);
  const [email, setEmail] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editName, setEditName] = useState("");

  const load = useCallback(async () => {
    const t = getAccessToken();
    if (!t) return;
    const h = { Authorization: `Bearer ${t}` };
    const [mr, ir] = await Promise.all([
      fetch(api("/api/v1/household/members"), { headers: h }),
      fetch(api("/api/v1/household/invites/pending"), { headers: h }),
    ]);
    if (mr.ok) {
      const data = (await mr.json()) as { members: Member[] };
      setMembers(data.members);
    }
    if (ir.ok) {
      const data = (await ir.json()) as { invites: PendingInvite[] };
      setInvites(data.invites);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  async function sendInvite(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setBusy(true);
    try {
      const r = await fetch(api("/api/v1/household/invites"), {
        method: "POST",
        headers: {
          Authorization: `Bearer ${getAccessToken()}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ email: email.trim() }),
      });
      if (!r.ok) throw new Error(await r.text());
      setEmail("");
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not send invite");
    } finally {
      setBusy(false);
    }
  }

  async function revokeInvite(id: string) {
    if (!confirm("Revoke this invite?")) return;
    const r = await fetch(api(`/api/v1/household/invites/${encodeURIComponent(id)}`), {
      method: "DELETE",
      headers: { Authorization: `Bearer ${getAccessToken()}` },
    });
    if (!r.ok) {
      setError(await r.text());
      return;
    }
    await load();
  }

  async function removeMember(userId: string) {
    if (!confirm("Remove this member from your plan? Their scans stay in their account history.")) return;
    const r = await fetch(api(`/api/v1/household/members/${encodeURIComponent(userId)}`), {
      method: "DELETE",
      headers: { Authorization: `Bearer ${getAccessToken()}` },
    });
    if (!r.ok) {
      setError(await r.text());
      return;
    }
    await load();
  }

  async function saveEdit(userId: string) {
    const r = await fetch(api(`/api/v1/household/members/${encodeURIComponent(userId)}`), {
      method: "PATCH",
      headers: {
        Authorization: `Bearer ${getAccessToken()}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ display_name: editName.trim() }),
    });
    if (!r.ok) {
      setError(await r.text());
      return;
    }
    setEditingId(null);
    await load();
  }

  const isOwner = user?.role === "owner";

  if (!isOwner) {
    return (
      <main className="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:px-8">
        <h1 className="font-heading text-2xl font-bold text-zinc-900">Family</h1>
        <p className="mt-2 text-sm text-zinc-600">
          Only the plan owner can invite or manage members. Your scans are visible only to you.
        </p>
      </main>
    );
  }

  const origin = typeof window !== "undefined" ? window.location.origin : "";

  return (
    <main className="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:px-8">
      <h1 className="font-heading text-2xl font-bold text-zinc-900">Family & seats</h1>
      <p className="mt-3 max-w-3xl text-sm leading-relaxed text-zinc-600">
        Invite up to five people (six seats total: one owner plus five members). Each person has their own dashboard and
        scans; invites expire in 24 hours.
      </p>

      <section className="mt-10 rounded-3xl border border-zinc-200 bg-white p-7 shadow-sm">
        <h2 className="text-sm font-bold uppercase tracking-wide text-zinc-500">Send invite</h2>
        <form onSubmit={sendInvite} className="mt-5 flex flex-col gap-3 sm:flex-row">
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="family.member@email.com"
            className="min-w-0 flex-1 rounded-2xl border border-zinc-200 bg-white px-3 py-2.5 text-sm text-zinc-900 outline-none ring-1 ring-zinc-200 focus:ring-2 focus:ring-oo-accent"
          />
          <button
            type="submit"
            disabled={busy}
            className="rounded-2xl bg-zinc-900 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-zinc-800 disabled:opacity-50"
          >
            Invite
          </button>
        </form>
        {error && <p className="mt-3 text-sm text-red-700">{error}</p>}
      </section>

      <section className="mt-8 rounded-3xl border border-zinc-200 bg-white p-7 shadow-sm">
        <h2 className="text-sm font-bold uppercase tracking-wide text-zinc-500">Pending invites</h2>
        {invites.length === 0 ? (
          <p className="mt-3 text-sm text-zinc-500">None</p>
        ) : (
          <ul className="mt-4 space-y-3">
            {invites.map((inv) => (
              <li
                key={inv.invite_id}
                className="flex flex-col gap-2 rounded-2xl border border-zinc-200 bg-zinc-50 p-4 sm:flex-row sm:items-center sm:justify-between"
              >
                <div>
                  <p className="text-sm font-medium text-zinc-900">{inv.invited_email || "—"}</p>
                  <p className="text-xs text-zinc-500">
                    Expires {new Date(inv.expires_at).toLocaleString()}
                  </p>
                  <p className="mt-1 break-all text-xs text-zinc-500">
                    Link:{" "}
                    <code className="rounded bg-zinc-200/80 px-1 text-zinc-800">
                      {origin}/dashboard/join?token={inv.token}
                    </code>
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => void revokeInvite(inv.invite_id)}
                  className="text-sm font-semibold text-red-700 hover:underline"
                >
                  Revoke
                </button>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="mt-8 rounded-3xl border border-zinc-200 bg-white p-7 shadow-sm">
        <h2 className="text-sm font-bold uppercase tracking-wide text-zinc-500">Household members</h2>
        <ul className="mt-4 divide-y divide-zinc-200">
          {members.map((m) => (
            <li key={m.user_id} className="flex flex-col gap-2 py-4 first:pt-0 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <p className="font-medium text-zinc-900">
                  {m.display_name || m.email}{" "}
                  <span className="text-xs font-normal text-zinc-500">({m.role})</span>
                </p>
                <p className="text-xs text-zinc-500">{m.email}</p>
              </div>
              {m.role === "member" && (
                <div className="flex flex-wrap gap-2">
                  {editingId === m.user_id ? (
                    <>
                      <input
                        value={editName}
                        onChange={(e) => setEditName(e.target.value)}
                        className="rounded-2xl border border-zinc-200 bg-white px-2 py-1 text-sm text-zinc-900"
                        placeholder="Display name"
                      />
                      <button
                        type="button"
                        className="text-sm font-semibold text-zinc-900 underline"
                        onClick={() => void saveEdit(m.user_id)}
                      >
                        Save
                      </button>
                      <button
                        type="button"
                        className="text-sm text-zinc-500"
                        onClick={() => setEditingId(null)}
                      >
                        Cancel
                      </button>
                    </>
                  ) : (
                    <>
                      <button
                        type="button"
                        className="text-sm font-semibold text-zinc-700 underline"
                        onClick={() => {
                          setEditingId(m.user_id);
                          setEditName(m.display_name);
                        }}
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        className="text-sm font-semibold text-red-700 underline"
                        onClick={() => void removeMember(m.user_id)}
                      >
                        Remove
                      </button>
                    </>
                  )}
                </div>
              )}
            </li>
          ))}
        </ul>
      </section>
    </main>
  );
}
