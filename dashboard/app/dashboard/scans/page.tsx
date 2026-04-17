import Link from "next/link";

type ScanFrequency = "manual" | "automatic";

type ScanHistoryRow = {
  id: string;
  createdAt: string;
  keyword: string;
  type: "Name" | "Email" | "Phone" | "Username" | "Address";
  frequency: ScanFrequency;
  status: "Completed" | "Running" | "Queued" | "Failed";
  findings: number;
};

const MOCK_HISTORY: ScanHistoryRow[] = [
  {
    id: "scan-001",
    createdAt: "2024-03-21 09:14",
    keyword: "Alex Carter",
    type: "Name",
    frequency: "automatic",
    status: "Completed",
    findings: 42,
  },
  {
    id: "scan-002",
    createdAt: "2024-03-18 19:02",
    keyword: "alex.carter@example.com",
    type: "Email",
    frequency: "manual",
    status: "Completed",
    findings: 18,
  },
  {
    id: "scan-003",
    createdAt: "2024-03-17 07:33",
    keyword: "+1 555 010 1234",
    type: "Phone",
    frequency: "automatic",
    status: "Running",
    findings: 0,
  },
];

export default function ScansPage() {
  return (
    <main className="min-h-screen bg-oo-canvas px-4 py-10 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-6xl space-y-10">
        <header className="space-y-3">
          <p className="text-sm font-medium uppercase tracking-wide text-zinc-500">Dashboard</p>
          <h1 className="font-heading text-3xl font-bold tracking-tight text-zinc-900 sm:text-4xl">Scans</h1>
          <p className="max-w-2xl text-sm text-zinc-600 sm:text-base">
            Review every scan OptOutOne has run for you—both the ones you triggered manually and the automatic
            background sweeps driven by your plan.
          </p>
        </header>

        <section className="grid gap-10 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
          <div className="space-y-10">
            <div className="rounded-3xl border border-zinc-200 bg-white p-7 shadow-sm sm:p-8">
              <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <h2 className="font-heading text-xl font-semibold text-zinc-900">Scan history</h2>
                  <p className="mt-2 text-sm text-zinc-600">
                    A unified view of your manual and scheduled scans across 150–800+ data brokers.
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    className="inline-flex items-center justify-center rounded-full border border-zinc-200 bg-white px-4 py-2 text-xs font-semibold text-zinc-900 shadow-sm transition hover:border-zinc-300"
                  >
                    Export CSV
                  </button>
                  <Link
                    href="/dashboard"
                    className="inline-flex items-center justify-center rounded-full bg-zinc-900 px-5 py-2 text-xs font-semibold text-white shadow-sm transition hover:bg-zinc-800"
                  >
                    Start new scan
                  </Link>
                </div>
              </div>

              <div className="mt-6 overflow-hidden rounded-2xl border border-zinc-200">
                <div className="overflow-x-auto">
                  <table className="min-w-full text-sm">
                    <thead className="bg-zinc-50 text-left text-xs font-bold uppercase tracking-wide text-zinc-600">
                      <tr>
                        <th className="px-4 py-3 sm:px-5">Created</th>
                        <th className="px-4 py-3 sm:px-5">Keyword</th>
                        <th className="px-4 py-3 sm:px-5">Type</th>
                        <th className="px-4 py-3 sm:px-5">Source</th>
                        <th className="px-4 py-3 sm:px-5">Status</th>
                        <th className="px-4 py-3 text-right sm:px-5">Findings</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-zinc-200 bg-white">
                      {MOCK_HISTORY.map((row) => (
                        <tr key={row.id} className="hover:bg-zinc-50/80">
                          <td className="whitespace-nowrap px-4 py-3 text-xs text-zinc-600 sm:px-5">{row.createdAt}</td>
                          <td className="max-w-xs px-4 py-3 text-sm font-medium text-zinc-900 sm:px-5">
                            <span className="line-clamp-2 break-all">{row.keyword}</span>
                          </td>
                          <td className="px-4 py-3 text-xs text-zinc-700 sm:px-5">{row.type}</td>
                          <td className="px-4 py-3 text-xs text-zinc-700 sm:px-5">
                            {row.frequency === "automatic" ? "Automatic schedule" : "Manual"}
                          </td>
                          <td className="px-4 py-3 sm:px-5">
                            <StatusPill status={row.status} />
                          </td>
                          <td className="px-4 py-3 text-right text-sm font-semibold tabular-nums text-zinc-900 sm:px-5">
                            {row.findings}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>

            <div className="grid gap-6 md:grid-cols-2">
              <Card
                title="Manual scans"
                body="On any plan you can jump into the dashboard and trigger on-demand scans using your latest profile details."
                items={[
                  "Scan by name, email, phone, username, or address",
                  "Great for one-off checks after big life events",
                  "Pairs with visual verification and DMCA tooling on eligible plans",
                ]}
              />
              <Card
                title="Automatic scans"
                body="Premium and Executive tiers unlock recurring scans across hundreds of brokers, ad networks, and data aggregators."
                items={[
                  "Quarterly, monthly, or weekly schedules based on your plan",
                  "Continuous monitoring for new broker entries",
                  "Ideal for executives, creators, and high-risk profiles",
                ]}
              />
            </div>
          </div>

          <aside className="space-y-6">
            <div className="rounded-3xl border border-zinc-200 bg-white p-6 text-sm text-zinc-700 shadow-sm">
              <p className="font-semibold text-zinc-900">Upgrade for continuous coverage</p>
              <p className="mt-2 text-xs leading-relaxed text-zinc-600">
                Core includes quarterly scans across ~150 people search sites. Premium and Executive expand coverage and
                frequency dramatically.
              </p>
              <ul className="mt-4 space-y-2 text-xs leading-relaxed text-zinc-600">
                <li>• Premium: monthly scans across ~400 sites</li>
                <li>• Executive: weekly/continuous scans across ~800+ sites</li>
              </ul>
              <Link
                href="/#pricing"
                className="mt-4 inline-flex text-xs font-semibold text-zinc-900 underline-offset-4 hover:underline"
              >
                Compare plans
              </Link>
            </div>

            <div className="rounded-3xl border border-zinc-200 bg-oo-warm p-6 text-xs text-zinc-700 shadow-sm">
              <p className="font-semibold text-zinc-900">How history works</p>
              <p className="mt-2 leading-relaxed">
                Scan history shows when we first detected an exposure, how many platforms were affected, and which plan
                triggered the scan.
              </p>
              <p className="mt-3 text-[11px] leading-relaxed text-zinc-500">
                Storage duration depends on your jurisdiction and data retention settings. Executive customers can request
                extended audit logs for legal or compliance purposes.
              </p>
            </div>
          </aside>
        </section>
      </div>
    </main>
  );
}

function StatusPill({
  status,
}: {
  status: ScanHistoryRow["status"];
}) {
  let color = "bg-zinc-100 text-zinc-700 ring-1 ring-zinc-200";
  if (status === "Completed") {
    color = "bg-emerald-50 text-emerald-800 ring-1 ring-emerald-200";
  } else if (status === "Running" || status === "Queued") {
    color = "bg-amber-50 text-amber-800 ring-1 ring-amber-200";
  } else if (status === "Failed") {
    color = "bg-rose-50 text-rose-800 ring-1 ring-rose-200";
  }
  return (
    <span className={`inline-flex items-center rounded-full px-2.5 py-1 text-[11px] font-semibold ${color}`}>
      {status}
    </span>
  );
}

function Card({
  title,
  body,
  items,
}: {
  title: string;
  body: string;
  items: string[];
}) {
  return (
    <div className="rounded-3xl border border-zinc-200 bg-white p-7 text-sm text-zinc-700 shadow-sm">
      <h3 className="font-heading text-base font-semibold text-zinc-900">{title}</h3>
      <p className="mt-2 text-xs leading-relaxed text-zinc-600">{body}</p>
      <ul className="mt-4 space-y-2 text-xs leading-relaxed text-zinc-600">
        {items.map((item) => (
          <li key={item}>• {item}</li>
        ))}
      </ul>
    </div>
  );
}
