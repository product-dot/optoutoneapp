import Link from "next/link";

export default function ManageProfilePage() {
  return (
    <main className="min-h-screen bg-oo-canvas px-4 py-10 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-5xl space-y-10">
        <header className="space-y-3">
          <p className="text-sm font-medium uppercase tracking-wide text-zinc-500">Dashboard</p>
          <h1 className="font-heading text-3xl font-bold tracking-tight text-zinc-900 sm:text-4xl">Manage Profile</h1>
          <p className="max-w-2xl text-sm text-zinc-600 sm:text-base">
            Keep your personal information up to date so scans stay accurate and automated removals can be submitted on
            your behalf.
          </p>
        </header>

        <section className="grid gap-10 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
          <div className="space-y-8">
            <div className="rounded-3xl border border-zinc-200 bg-white p-7 shadow-sm sm:p-8">
              <h2 className="font-heading text-xl font-semibold text-zinc-900">Primary identity</h2>
              <p className="mt-2 text-sm text-zinc-600">
                This information powers your name, email, phone, and address based scans.
              </p>

              <form className="mt-8 grid gap-5 md:grid-cols-2">
                <Field label="First name" placeholder="John" />
                <Field label="Last name" placeholder="Doe" />
                <Field label="Email" type="email" placeholder="you@example.com" />
                <Field label="Phone" type="tel" placeholder="+1 555 010 1234" />
                <Field label="City" placeholder="Albany" />
                <Field label="State / Region" placeholder="New York" />
                <Field
                  className="md:col-span-2"
                  label="Street address"
                  placeholder="123 Main Street, Apt 4"
                />
              </form>

              <div className="mt-8 flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  className="inline-flex items-center justify-center rounded-full bg-zinc-900 px-6 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-zinc-800"
                >
                  Save profile
                </button>
                <p className="text-xs text-zinc-500">Changes will apply to all future manual and automatic scans.</p>
              </div>
            </div>

            <div className="rounded-3xl border border-zinc-200 bg-white p-7 shadow-sm sm:p-8">
              <h2 className="font-heading text-xl font-semibold text-zinc-900">Family members</h2>
              <p className="mt-2 text-sm text-zinc-600">
                OptOutOne is designed for families. Add spouses, children, or dependents so we can include them in your
                Premium and Executive tier protections.
              </p>

              <div className="mt-5 grid gap-3 text-sm text-zinc-700">
                <EmptyRow label="No family members added yet." />
              </div>

              <button
                type="button"
                className="mt-5 inline-flex items-center justify-center rounded-full border border-dashed border-zinc-300 bg-zinc-50 px-4 py-2 text-xs font-semibold text-zinc-700 transition hover:border-zinc-400 hover:bg-zinc-100"
              >
                + Add family member
              </button>
            </div>
          </div>

          <aside className="space-y-6">
            <div className="rounded-3xl border border-zinc-200 bg-white p-6 shadow-sm">
              <h3 className="font-heading text-sm font-semibold uppercase tracking-wide text-zinc-900">
                Why profile accuracy matters
              </h3>
              <p className="mt-3 text-sm leading-relaxed text-zinc-600">
                Our broker search engine and SpiderFoot integration rely on these identity details to generate accurate
                queries, match you to the right records, and power automated opt-outs.
              </p>
              <ul className="mt-4 space-y-2 text-xs leading-relaxed text-zinc-600">
                <li>• Better matches across 150–800+ brokers</li>
                <li>• Fewer false positives and irrelevant hits</li>
                <li>• Faster resolution when proof is required</li>
              </ul>
            </div>

            <div className="rounded-3xl border border-zinc-200 bg-oo-warm p-6 text-sm text-zinc-700 shadow-sm">
              <p className="font-semibold text-zinc-900">Need to update legal or DMCA contact info?</p>
              <p className="mt-2 text-xs leading-relaxed text-zinc-600">
                Executive customers can work directly with a Dedicated Case Manager to adjust legal contact details and
                escalation workflows.
              </p>
              <Link
                href="/#pricing"
                className="mt-3 inline-flex text-xs font-semibold text-zinc-900 underline-offset-4 hover:underline"
              >
                View Executive plan
              </Link>
            </div>
          </aside>
        </section>
      </div>
    </main>
  );
}

function Field({
  label,
  placeholder,
  type = "text",
  className,
}: {
  label: string;
  placeholder: string;
  type?: string;
  className?: string;
}) {
  return (
    <label className={className ? `block ${className}` : "block"}>
      <span className="text-xs font-medium text-zinc-700">{label}</span>
      <input
        type={type}
        placeholder={placeholder}
        className="mt-1.5 w-full rounded-2xl border border-zinc-200 bg-white px-3 py-2.5 text-sm text-zinc-900 outline-none ring-1 ring-zinc-200 transition placeholder:text-zinc-400 focus:ring-2 focus:ring-oo-accent"
      />
    </label>
  );
}

function EmptyRow({ label }: { label: string }) {
  return (
    <p className="rounded-2xl border border-dashed border-zinc-200 bg-zinc-50 px-3 py-3 text-xs text-zinc-600">{label}</p>
  );
}
