import Link from "next/link";

type ReportRow = {
  id: string;
  createdAt: string;
  label: string;
  scope: "Single scan" | "Monthly summary" | "Executive dossier";
  format: "PDF" | "CSV" | "ZIP";
  includesScreenshots: boolean;
};

const MOCK_REPORTS: ReportRow[] = [
  {
    id: "rep-001",
    createdAt: "2024-03-21 09:20",
    label: "Scan report – Alex Carter (Name)",
    scope: "Single scan",
    format: "PDF",
    includesScreenshots: false,
  },
  {
    id: "rep-002",
    createdAt: "2024-03-18 19:05",
    label: "Screenshot proof bundle – alex.carter@example.com",
    scope: "Single scan",
    format: "ZIP",
    includesScreenshots: true,
  },
  {
    id: "rep-003",
    createdAt: "2024-03-01 08:00",
    label: "Monthly privacy summary – February",
    scope: "Monthly summary",
    format: "PDF",
    includesScreenshots: true,
  },
];

export default function ReportsPage() {
  return (
    <main className="min-h-screen bg-oo-canvas px-4 py-10 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-6xl space-y-10">
        <header className="space-y-3">
          <p className="text-sm font-medium uppercase tracking-wide text-zinc-500">Dashboard</p>
          <h1 className="font-heading text-3xl font-bold tracking-tight text-zinc-900 sm:text-4xl">Reports</h1>
          <p className="max-w-2xl text-sm text-zinc-600 sm:text-base">
            Download proof of work, monthly summaries, and screenshot bundles that show exactly where your data appeared
            and how we removed it.
          </p>
        </header>

        <section className="grid gap-10 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
          <div className="space-y-10">
            <div className="rounded-3xl border border-zinc-200 bg-white p-7 shadow-sm sm:p-8">
              <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <h2 className="font-heading text-xl font-semibold text-zinc-900">Downloadable reports</h2>
                  <p className="mt-2 text-sm text-zinc-600">
                    Every scan can generate a human-readable summary and, on eligible plans, a visual proof bundle with
                    before/after screenshots.
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    className="inline-flex items-center justify-center rounded-full border border-zinc-200 bg-white px-4 py-2 text-xs font-semibold text-zinc-900 shadow-sm transition hover:border-zinc-300"
                  >
                    Request new report
                  </button>
                  <Link
                    href="/dashboard"
                    className="inline-flex items-center justify-center rounded-full bg-zinc-900 px-5 py-2 text-xs font-semibold text-white shadow-sm transition hover:bg-zinc-800"
                  >
                    View latest scan
                  </Link>
                </div>
              </div>

              <div className="mt-6 overflow-hidden rounded-2xl border border-zinc-200">
                <div className="overflow-x-auto">
                  <table className="min-w-full text-sm">
                    <thead className="bg-zinc-50 text-left text-xs font-bold uppercase tracking-wide text-zinc-600">
                      <tr>
                        <th className="px-4 py-3 sm:px-5">Created</th>
                        <th className="px-4 py-3 sm:px-5">Report</th>
                        <th className="px-4 py-3 sm:px-5">Type</th>
                        <th className="px-4 py-3 sm:px-5">Format</th>
                        <th className="px-4 py-3 sm:px-5">Screenshots</th>
                        <th className="px-4 py-3 text-right sm:px-5">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-zinc-200 bg-white">
                      {MOCK_REPORTS.map((row) => (
                        <tr key={row.id} className="hover:bg-zinc-50/80">
                          <td className="whitespace-nowrap px-4 py-3 text-xs text-zinc-600 sm:px-5">{row.createdAt}</td>
                          <td className="max-w-md px-4 py-3 text-sm font-medium text-zinc-900 sm:px-5">
                            <span className="line-clamp-2 break-normal">{row.label}</span>
                          </td>
                          <td className="px-4 py-3 text-xs text-zinc-700 sm:px-5">{row.scope}</td>
                          <td className="px-4 py-3 text-xs text-zinc-700 sm:px-5">{row.format}</td>
                          <td className="px-4 py-3 text-xs text-zinc-700 sm:px-5">
                            {row.includesScreenshots ? "Yes – screenshot proof" : "No"}
                          </td>
                          <td className="px-4 py-3 text-right sm:px-5">
                            <div className="flex justify-end gap-2">
                              <button
                                type="button"
                                className="rounded-full border border-zinc-200 bg-white px-3 py-1 text-xs font-semibold text-zinc-900 transition hover:border-zinc-300"
                              >
                                Download
                              </button>
                              <button
                                type="button"
                                className="rounded-full border border-zinc-200 bg-zinc-50 px-3 py-1 text-xs font-semibold text-zinc-600 transition hover:border-zinc-300"
                              >
                                Share link
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>

            <div className="grid gap-6 md:grid-cols-2">
              <ReportCard
                title="Summary text reports"
                body="Core customers receive concise summaries describing where your data appeared and what actions we took."
                bullets={[
                  "Ideal for quick reviews and record keeping",
                  "Lists brokers, URLs, and status at a glance",
                  "Delivered as downloadable PDFs",
                ]}
              />
              <ReportCard
                title="Screenshot proof bundles"
                body="Premium and Executive unlock our visual verification engine with before/after screenshot evidence of takedowns."
                bullets={[
                  "ZIP bundles grouped by broker and exposure",
                  "Useful for legal, brand, or compliance teams",
                  "Shows exactly what the web looked like before and after",
                ]}
              />
            </div>
          </div>

          <aside className="space-y-6">
            <div className="rounded-3xl border border-zinc-200 bg-white p-6 text-sm text-zinc-700 shadow-sm">
              <p className="font-semibold text-zinc-900">Who are reports for?</p>
              <p className="mt-2 text-xs leading-relaxed text-zinc-600">
                Customers use reports for HR reviews, brand protection briefings, legal complaints, and personal record
                keeping.
              </p>
              <ul className="mt-4 space-y-2 text-xs leading-relaxed text-zinc-600">
                <li>• Document your privacy improvements over time</li>
                <li>• Share proof with attorneys or PR teams</li>
                <li>• Provide evidence to platforms that require documentation</li>
              </ul>
            </div>

            <div className="rounded-3xl border border-zinc-200 bg-oo-warm p-6 text-xs text-zinc-700 shadow-sm">
              <p className="font-semibold text-zinc-900">Retention & security</p>
              <p className="mt-2 leading-relaxed">
                Reports may contain sensitive URLs and screenshots. Links are time-limited and can be revoked from your
                account page in Executive plans.
              </p>
              <p className="mt-3 text-[11px] leading-relaxed text-zinc-500">
                For high-risk customers, we recommend downloading and storing reports in your own encrypted archive after
                review.
              </p>
            </div>
          </aside>
        </section>
      </div>
    </main>
  );
}

function ReportCard({
  title,
  body,
  bullets,
}: {
  title: string;
  body: string;
  bullets: string[];
}) {
  return (
    <div className="rounded-3xl border border-zinc-200 bg-white p-7 text-sm text-zinc-700 shadow-sm">
      <h3 className="font-heading text-base font-semibold text-zinc-900">{title}</h3>
      <p className="mt-2 text-xs leading-relaxed text-zinc-600">{body}</p>
      <ul className="mt-4 space-y-2 text-xs leading-relaxed text-zinc-600">
        {bullets.map((b) => (
          <li key={b}>• {b}</li>
        ))}
      </ul>
    </div>
  );
}
