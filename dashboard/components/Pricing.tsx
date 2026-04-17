import Link from "next/link";

export default function Pricing() {
  const plans = [
    {
      name: "Core",
      price: "$24.99",
      annualPrice: "$14.99",
      period: "/month",
      annualPeriod: "/month",
      annualBilling: "Billed annually",
      description: "Perfect for individuals",
      features: [
        "1 User Seat",
        "~150 Core People Search Sites",
        "Quarterly Scans",
        "Summary Text Reports",
        "Email Support",
        "DIY DMCA Toolkit",
      ],
      cta: "Get started",
      highlighted: false,
    },
    {
      name: "Premium",
      price: "$59.99",
      annualPrice: "$39.99",
      period: "/month",
      annualPeriod: "/month",
      annualBilling: "Billed annually",
      description: "Best for families",
      features: [
        "4 User Seats",
        "~400 Marketing/Aggregator Sites",
        "Monthly Scans",
        "Screenshot Proof Reports",
        "Chat & Email Support",
        "3 Managed DMCA Takedowns/Year",
        "Family Dashboard",
      ],
      cta: "Get started",
      highlighted: true,
    },
    {
      name: "Executive",
      price: "$199.99",
      annualPrice: "$149.99",
      period: "/month",
      annualPeriod: "/month",
      annualBilling: "Billed annually",
      description: "For high-risk individuals",
      features: [
        "6 User Seats",
        "~800+ Global/Niche/Financial Sites",
        "Weekly/Continuous Scans",
        "Human Audit + Screenshot Proof",
        "Dedicated Case Manager",
        "Unlimited Managed DMCA Takedowns",
        "Asset Vault for Copyright Protection",
        "MFA Security",
      ],
      cta: "Get started",
      highlighted: false,
    },
  ];

  return (
    <section id="pricing" className="bg-oo-warm py-12 sm:py-16 md:py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mb-8 text-center sm:mb-12 md:mb-16">
          <h2 className="mb-3 font-heading text-2xl font-bold text-zinc-900 sm:mb-4 sm:text-3xl md:text-4xl">Pricing</h2>
          <div className="mx-auto mb-4 h-1 w-24 rounded-full bg-oo-accent sm:mb-6" />
          <p className="mx-auto max-w-2xl px-4 text-base text-zinc-600 sm:text-lg md:text-xl">
            Choose the plan that fits your privacy protection needs
          </p>
        </div>

        <div className="grid items-stretch gap-4 sm:grid-cols-2 sm:gap-6 md:grid-cols-3 md:gap-8">
          {plans.map((plan, index) => (
            <div
              key={index}
              className={`group flex h-full flex-col rounded-3xl border bg-white p-4 shadow-sm transition duration-300 hover:shadow-md sm:p-6 md:p-8 ${
                plan.highlighted ? "border-2 border-oo-accent ring-2 ring-oo-accent/20" : "border-zinc-200 hover:border-zinc-300"
              }`}
            >
              <div className="mb-4 text-center sm:mb-6">
                <h3 className="mb-1 font-heading text-xl font-bold text-zinc-900 sm:mb-2 sm:text-2xl">{plan.name}</h3>
                <p className="mb-3 text-sm text-zinc-600 sm:mb-4 sm:text-base">{plan.description}</p>
                <div className="flex flex-col items-center">
                  <div className="flex items-baseline justify-center">
                    <span className="text-3xl font-bold text-zinc-900 sm:text-4xl md:text-5xl">{plan.price}</span>
                    <span className="ml-1 text-sm text-zinc-500 sm:ml-2 sm:text-base">{plan.period}</span>
                  </div>
                  <div className="mt-2 text-xs sm:text-sm">
                    <div className="flex flex-wrap items-center justify-center gap-1 sm:gap-2">
                      <span className="font-semibold text-zinc-900">{plan.annualPrice}</span>
                      <span className="text-zinc-500">{plan.annualPeriod}</span>
                      <span className="text-xs text-zinc-400">({plan.annualBilling})</span>
                    </div>
                    <div className="mt-1 text-xs font-medium text-zinc-500">
                      Save{" "}
                      {Math.round(
                        ((parseFloat(plan.price.replace("$", "")) - parseFloat(plan.annualPrice.replace("$", ""))) /
                          parseFloat(plan.price.replace("$", ""))) *
                          100
                      )}
                      % annually
                    </div>
                  </div>
                </div>
              </div>

              <ul className="mb-4 flex-1 space-y-2 sm:mb-8 sm:space-y-3">
                {plan.features.map((feature, featureIndex) => (
                  <li key={featureIndex} className="flex items-start">
                    <svg
                      className="mr-2 mt-0.5 h-4 w-4 flex-shrink-0 text-oo-slate sm:h-5 sm:w-5"
                      fill="currentColor"
                      viewBox="0 0 20 20"
                    >
                      <path
                        fillRule="evenodd"
                        d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z"
                        clipRule="evenodd"
                      />
                    </svg>
                    <span className="text-sm text-zinc-700 sm:text-base">{feature}</span>
                  </li>
                ))}
              </ul>

              <Link
                href="/signup"
                className={`group mt-auto block w-full rounded-full py-2.5 text-center text-sm font-semibold transition sm:py-3 sm:text-base ${
                  plan.highlighted
                    ? "bg-oo-accent text-oo-slate shadow-md hover:brightness-[0.97]"
                    : "border border-zinc-200 bg-white text-zinc-900 hover:border-zinc-400"
                }`}
              >
                <span className="relative flex items-center justify-center gap-2">
                  {plan.cta}
                  {plan.highlighted && (
                    <svg
                      className="h-4 w-4 transform transition-transform group-hover:translate-x-1"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7l5 5m0 0l-5 5m5-5H6" />
                    </svg>
                  )}
                </span>
              </Link>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
