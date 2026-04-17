import Link from "next/link";

const plans = [
  {
    name: "Core",
    price: "$24.99",
    annualPrice: "$14.99",
    period: "/month",
    annualBilling: "Billed annually",
    description: "Perfect for individuals who want to get out of people search sites and basic brokers.",
    features: [
      "1 user seat",
      "~150 core people search sites",
      "Quarterly scans",
      "Summary text reports",
      "Email support",
      "DIY DMCA toolkit",
    ],
    tier: "Good",
  },
  {
    name: "Premium",
    price: "$59.99",
    annualPrice: "$39.99",
    period: "/month",
    annualBilling: "Billed annually",
    description: "Best for families that want always-on monitoring and screenshot proof.",
    features: [
      "4 user seats",
      "~400 marketing/aggregator sites",
      "Monthly scans",
      "Screenshot proof reports",
      "Chat & email support",
      "3 managed DMCA takedowns/year",
      "Family dashboard",
    ],
    tier: "Better",
  },
  {
    name: "Executive",
    price: "$199.99",
    annualPrice: "$149.99",
    period: "/month",
    annualBilling: "Billed annually",
    description: "For executives, creators, and high-risk individuals with complex exposure.",
    features: [
      "6 user seats",
      "~800+ global/niche/financial sites",
      "Weekly/continuous scans",
      "Human audit + screenshot proof",
      "Dedicated Case Manager",
      "Unlimited managed DMCA takedowns",
      "Asset vault for copyright protection",
      "MFA security",
    ],
    tier: "Best",
  },
] as const;

const PLAN_ORDER = ["Core", "Premium", "Executive"] as const;

function planOrderIndex(name: string): number {
  return (PLAN_ORDER as readonly string[]).indexOf(name);
}

export default function PlansPage() {
  const currentPlanName = "Core";

  return (
    <main className="min-h-screen bg-oo-canvas px-4 py-10 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-6xl space-y-12">
        <header className="space-y-3">
          <p className="text-sm font-medium uppercase tracking-wide text-zinc-500">Dashboard</p>
          <h1 className="font-heading text-3xl font-bold tracking-tight text-zinc-900 sm:text-4xl">Plans</h1>
          <p className="max-w-2xl text-sm text-zinc-600 sm:text-base">
            See your current protection level and explore how Core, Premium, and Executive tiers change scan frequency,
            coverage, and support.
          </p>
        </header>

        <section className="grid gap-10 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
          <div className="space-y-10">
            <div className="rounded-3xl border border-zinc-200 bg-white p-7 shadow-sm sm:p-8">
              <h2 className="font-heading text-xl font-semibold text-zinc-900">
                Current plan:{" "}
                <span className="inline-flex items-center rounded-full bg-zinc-900 px-3 py-1 text-sm font-semibold text-white">
                  {currentPlanName}
                </span>
              </h2>
              <p className="mt-3 max-w-2xl text-sm text-zinc-600">
                You can upgrade at any time. We&apos;ll keep your scan history, opt-out requests, and report archive as
                you move between tiers.
              </p>

              <dl className="mt-8 grid gap-6 text-sm text-zinc-700 sm:grid-cols-3">
                <Stat label="Scan frequency" value="Quarterly" helper="Automatic with manual on-demand scans" />
                <Stat label="Coverage" value="~150 brokers" helper="Core people search and data broker sites" />
                <Stat label="Seats" value="1" helper="Upgrade to protect family members" />
              </dl>
            </div>

            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {plans.map((plan) => {
                const isCurrent = plan.name === currentPlanName;
                const highlight = plan.name === "Premium";
                const changeLabel =
                  planOrderIndex(plan.name) < planOrderIndex(currentPlanName) ? "Downgrade" : "Upgrade";
                return (
                  <article
                    key={plan.name}
                    className={`flex flex-col rounded-3xl border bg-white p-6 text-sm shadow-sm transition hover:shadow-md sm:p-7 ${
                      highlight ? "border-2 border-oo-accent ring-2 ring-oo-accent/20" : "border-zinc-200"
                    }`}
                  >
                    <div className="mb-4 flex items-center justify-between gap-3">
                      <div>
                        <h3 className="font-heading text-base font-semibold text-zinc-900">{plan.name}</h3>
                        <p className="text-xs uppercase tracking-wide text-zinc-500">{plan.tier} protection</p>
                      </div>
                      {highlight && (
                        <span className="rounded-full bg-zinc-900 px-2.5 py-1 text-[11px] font-semibold text-white">
                          Most popular
                        </span>
                      )}
                    </div>
                    <p className="text-xs leading-relaxed text-zinc-600">{plan.description}</p>

                    <div className="mt-5">
                      <div className="flex items-baseline gap-1">
                        <span className="text-2xl font-bold text-zinc-900">{plan.price}</span>
                        <span className="text-xs text-zinc-600">{plan.period}</span>
                      </div>
                      <p className="mt-2 text-[11px] text-zinc-500">
                        {plan.annualPrice}
                        {plan.period} • {plan.annualBilling}
                      </p>
                    </div>

                    <ul className="mt-6 flex-1 space-y-2 text-xs leading-relaxed text-zinc-700">
                      {plan.features.map((f) => (
                        <li key={f}>• {f}</li>
                      ))}
                    </ul>

                    <div className="mt-8">
                      {isCurrent ? (
                        <button
                          type="button"
                          className="inline-flex w-full items-center justify-center rounded-full border border-zinc-200 bg-zinc-50 px-4 py-2.5 text-xs font-semibold text-zinc-500"
                          disabled
                        >
                          Current plan
                        </button>
                      ) : (
                        <button
                          type="button"
                          className={`inline-flex w-full items-center justify-center rounded-full px-4 py-2.5 text-xs font-semibold transition ${
                            highlight
                              ? "bg-zinc-900 text-white shadow-sm hover:bg-zinc-800"
                              : "border border-zinc-200 bg-white text-zinc-900 hover:border-zinc-300"
                          }`}
                        >
                          {changeLabel}
                        </button>
                      )}
                    </div>
                  </article>
                );
              })}
            </div>
          </div>

          <aside className="space-y-6">
            <div className="rounded-3xl border border-zinc-200 bg-white p-6 text-sm text-zinc-700 shadow-sm">
              <p className="font-semibold text-zinc-900">How tiers map to features</p>
              <ul className="mt-3 space-y-2 text-xs leading-relaxed text-zinc-600">
                <li>• Core: foundational removal from major people search sites.</li>
                <li>• Premium: family dashboard, screenshot proof, and monthly scans.</li>
                <li>• Executive: continuous scans, human audits, and concierge DMCA support.</li>
              </ul>
              <Link
                href="/#pricing"
                className="mt-4 inline-flex text-xs font-semibold text-zinc-900 underline-offset-4 hover:underline"
              >
                View public pricing page
              </Link>
            </div>

            <div className="rounded-3xl border border-zinc-200 bg-oo-warm p-6 text-xs text-zinc-700 shadow-sm">
              <p className="font-semibold text-zinc-900">Need a custom plan?</p>
              <p className="mt-2 leading-relaxed">
                High-volume creators, enterprises, and public figures often need bespoke coverage, legal workflows, or
                larger seat counts.
              </p>
              <p className="mt-3 text-[11px] leading-relaxed text-zinc-500">
                Talk to us about security officer access, API integrations, and white-label reporting for agencies.
              </p>
            </div>
          </aside>
        </section>
      </div>
    </main>
  );
}

function Stat({
  label,
  value,
  helper,
}: {
  label: string;
  value: string;
  helper: string;
}) {
  return (
    <div>
      <dt className="text-xs font-medium uppercase tracking-wide text-zinc-500">{label}</dt>
      <dd className="mt-1 text-sm font-semibold text-zinc-900">{value}</dd>
      <p className="mt-1 text-[11px] leading-relaxed text-zinc-500">{helper}</p>
    </div>
  );
}
