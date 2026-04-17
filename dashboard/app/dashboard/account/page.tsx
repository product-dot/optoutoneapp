import Link from "next/link";

export default function AccountPage() {
  return (
    <main className="min-h-screen bg-oo-canvas px-4 py-10 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-4xl space-y-10">
        <header className="space-y-3">
          <p className="text-sm font-medium uppercase tracking-wide text-zinc-500">Dashboard</p>
          <h1 className="font-heading text-3xl font-bold tracking-tight text-zinc-900 sm:text-4xl">Account</h1>
          <p className="max-w-2xl text-sm text-zinc-600 sm:text-base">
            Manage login details, security controls, notification preferences, and how we communicate about new exposures.
          </p>
        </header>

        <section className="space-y-8">
          <div className="rounded-3xl border border-zinc-200 bg-white p-7 shadow-sm sm:p-8">
            <h2 className="font-heading text-xl font-semibold text-zinc-900">Sign-in & security</h2>
            <p className="mt-2 text-sm text-zinc-600">
              Keep your OptOutOne account locked down. Executive customers can enable additional controls through their
              Case Manager.
            </p>

            <div className="mt-6 grid gap-4 text-sm text-zinc-700 md:grid-cols-2">
              <Field label="Email" value="you@example.com" actionLabel="Change email" />
              <Field label="Password" value="••••••••••••" actionLabel="Update password" />
              <ToggleRow
                label="Multi-factor authentication (MFA)"
                description="Available on Executive plans for additional account security."
                enabled={false}
              />
              <ToggleRow
                label="New device alerts"
                description="Email you when your account is accessed from a new browser or device."
                enabled
              />
            </div>
          </div>

          <div className="grid gap-8 md:grid-cols-2">
            <div className="rounded-3xl border border-zinc-200 bg-white p-6 text-sm text-zinc-700 shadow-sm sm:p-7">
              <h2 className="font-heading text-base font-semibold text-zinc-900">Notifications</h2>
              <p className="mt-2 text-xs leading-relaxed text-zinc-600">
                Decide how often we reach out with exposure alerts, scan summaries, and product updates.
              </p>
              <ul className="mt-4 space-y-3 text-xs text-zinc-600">
                <li>
                  <label className="flex items-start gap-2">
                    <input type="checkbox" defaultChecked className="mt-0.5 h-4 w-4 rounded border-zinc-300" />
                    <span>
                      <span className="font-medium text-zinc-900">Critical exposure alerts</span>
                      <br />
                      Get immediate emails when we detect high-risk exposures.
                    </span>
                  </label>
                </li>
                <li>
                  <label className="flex items-start gap-2">
                    <input type="checkbox" defaultChecked className="mt-0.5 h-4 w-4 rounded border-zinc-300" />
                    <span>
                      <span className="font-medium text-zinc-900">Scan summaries</span>
                      <br />
                      Receive periodic roundups of new removals and open exposures.
                    </span>
                  </label>
                </li>
                <li>
                  <label className="flex items-start gap-2">
                    <input type="checkbox" className="mt-0.5 h-4 w-4 rounded border-zinc-300" />
                    <span>
                      <span className="font-medium text-zinc-900">Product updates</span>
                      <br />
                      Learn when we add new brokers, features, or plans.
                    </span>
                  </label>
                </li>
              </ul>
            </div>

            <div className="rounded-3xl border border-zinc-200 bg-white p-6 text-sm text-zinc-700 shadow-sm sm:p-7">
              <h2 className="font-heading text-base font-semibold text-zinc-900">Data & privacy controls</h2>
              <p className="mt-2 text-xs leading-relaxed text-zinc-600">
                OptOutOne exists to reduce your online footprint. You&apos;re always in control of what we store and for
                how long.
              </p>
              <ul className="mt-4 space-y-2 text-xs text-zinc-600">
                <li>• Request a copy of your data</li>
                <li>• Ask us to forget specific scans or reports</li>
                <li>• Configure retention windows based on your risk profile</li>
              </ul>
              <button
                type="button"
                className="mt-4 inline-flex items-center justify-center rounded-full border border-zinc-200 bg-white px-4 py-2 text-xs font-semibold text-zinc-900 shadow-sm transition hover:border-zinc-300"
              >
                Open privacy request
              </button>
            </div>
          </div>

          <div className="rounded-3xl border border-rose-200 bg-rose-50 p-7 text-sm text-rose-900 shadow-sm">
            <h2 className="font-heading text-base font-semibold">Danger zone</h2>
            <p className="mt-2 text-xs leading-relaxed text-rose-800">
              Canceling your subscription or deleting your account will stop future scans. Existing reports and history
              may be removed depending on your selections.
            </p>
            <div className="mt-4 flex flex-wrap items-center gap-3">
              <button
                type="button"
                className="inline-flex items-center justify-center rounded-full border border-rose-300 bg-white px-4 py-2 text-xs font-semibold text-rose-800 transition hover:border-rose-400"
              >
                Cancel subscription
              </button>
              <button
                type="button"
                className="inline-flex items-center justify-center rounded-full border border-rose-500 bg-rose-600 px-4 py-2 text-xs font-semibold text-white shadow-sm transition hover:bg-rose-700"
              >
                Delete account
              </button>
              <Link
                href="/#pricing"
                className="text-xs font-semibold text-rose-900 underline-offset-4 hover:underline"
              >
                View plan alternatives
              </Link>
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}

function Field({
  label,
  value,
  actionLabel,
}: {
  label: string;
  value: string;
  actionLabel?: string;
}) {
  return (
    <div className="rounded-2xl border border-zinc-200 bg-zinc-50 px-4 py-3">
      <div className="flex items-center justify-between gap-4">
        <div>
          <p className="text-xs font-medium text-zinc-500">{label}</p>
          <p className="mt-0.5 text-sm font-semibold text-zinc-900">{value}</p>
        </div>
        {actionLabel && (
          <button type="button" className="text-xs font-semibold text-zinc-900 underline-offset-4 hover:underline">
            {actionLabel}
          </button>
        )}
      </div>
    </div>
  );
}

function ToggleRow({
  label,
  description,
  enabled,
}: {
  label: string;
  description: string;
  enabled: boolean;
}) {
  return (
    <div className="rounded-2xl border border-zinc-200 bg-zinc-50 px-4 py-3">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-xs font-medium text-zinc-900">{label}</p>
          <p className="mt-0.5 text-xs text-zinc-600">{description}</p>
        </div>
        <button
          type="button"
          className={`mt-0.5 inline-flex h-6 w-11 shrink-0 items-center rounded-full border transition ${
            enabled ? "border-emerald-600 bg-emerald-500" : "border-zinc-300 bg-zinc-200"
          }`}
          aria-pressed={enabled}
        >
          <span
            className={`ml-1 inline-block h-4 w-4 rounded-full bg-white shadow transition ${
              enabled ? "translate-x-4" : ""
            }`}
          />
        </button>
      </div>
    </div>
  );
}
