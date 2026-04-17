export default function Comparison() {
  const competitors = [
    {
      feature: "Individual Plan",
      service1: "$16.00",
      service2: "$10.75",
      service3: "$24.99",
      service4: "N/A",
      optOutOne: "$24.99",
      optOutOneHighlight: true,
    },
    {
      feature: "Family Plan",
      service1: "$32.00",
      service2: "$27.42",
      service3: "N/A",
      service4: "N/A",
      optOutOne: "$59.99",
      optOutOneHighlight: true,
    },
    {
      feature: "Executive Plan",
      service1: "None",
      service2: "None",
      service3: "Custom",
      service4: "$3k-$25k/yr",
      optOutOne: "$199.99/mo",
      optOutOneHighlight: true,
    },
    {
      feature: "Visual Proof",
      service1: "❌ No",
      service2: "✅ Reports",
      service3: "✅ Yes",
      service4: "✅ Yes",
      optOutOne: "✅ Live Dashboard",
      optOutOneHighlight: true,
    },
    {
      feature: "DMCA Takedowns",
      service1: "❌ None",
      service2: "❌ Limited",
      service3: "❌ None",
      service4: "✅ Yes",
      optOutOne: "✅ Core Feature",
      optOutOneHighlight: true,
    },
    {
      feature: "Family Dashboard",
      service1: "Basic",
      service2: "Bundle",
      service3: "Separate",
      service4: "N/A",
      optOutOne: "✅ Unified",
      optOutOneHighlight: true,
    },
    {
      feature: "Support",
      service1: "Email Only",
      service2: "Email/Phone",
      service3: "Email/Chat",
      service4: "Premium",
      optOutOne: "✅ Case Manager",
      optOutOneHighlight: true,
    },
    {
      feature: "Scan Frequency",
      service1: "Quarterly",
      service2: "Quarterly",
      service3: "Monthly",
      service4: "Continuous",
      optOutOne: "✅ Weekly",
      optOutOneHighlight: true,
    },
    {
      feature: "Site Coverage",
      service1: "~150",
      service2: "~200",
      service3: "~200",
      service4: "~500+",
      optOutOne: "✅ ~800+",
      optOutOneHighlight: true,
    },
    {
      feature: "Transparency",
      service1: "❌ No",
      service2: "Limited",
      service3: "Good",
      service4: "Limited",
      optOutOne: "✅ Full",
      optOutOneHighlight: true,
    },
  ];

  return (
    <section id="comparison" className="bg-white py-12 sm:py-16">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mb-8 text-center">
          <h2 className="mb-3 font-heading text-3xl font-bold text-zinc-900">How OptOutOne Compares</h2>
          <div className="mx-auto mb-4 h-1 w-24 rounded-full bg-oo-accent" />
          <p className="mx-auto max-w-2xl text-lg text-zinc-600">
            See why OptOutOne is the premium choice for comprehensive privacy protection
          </p>
        </div>

        <div className="flex justify-center">
          <div className="w-full max-w-5xl overflow-x-auto rounded-3xl border border-zinc-200 shadow-sm sm:rounded-3xl">
            <table className="min-w-[600px] w-full divide-y divide-zinc-200 bg-white">
              <thead className="bg-zinc-50">
                <tr>
                  <th className="px-3 py-3 text-left text-xs font-bold uppercase text-zinc-900">Feature</th>
                  <th className="px-3 py-3 text-center text-xs font-bold uppercase text-zinc-900">Service 1</th>
                  <th className="px-3 py-3 text-center text-xs font-bold uppercase text-zinc-900">Service 2</th>
                  <th className="px-3 py-3 text-center text-xs font-bold uppercase text-zinc-900">Service 3</th>
                  <th className="px-3 py-3 text-center text-xs font-bold uppercase text-zinc-900">Service 4</th>
                  <th className="bg-oo-accent/30 px-3 py-3 text-center text-xs font-bold uppercase text-zinc-900">
                    OptOutOne
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-200">
                {competitors.map((row, index) => (
                  <tr key={index} className="bg-white hover:bg-zinc-50/80">
                    <td className="px-3 py-2 text-xs font-semibold text-zinc-900">{row.feature}</td>
                    <td className="px-3 py-2 text-center text-xs text-zinc-600">{row.service1}</td>
                    <td className="px-3 py-2 text-center text-xs text-zinc-600">{row.service2}</td>
                    <td className="px-3 py-2 text-center text-xs text-zinc-600">{row.service3}</td>
                    <td className="px-3 py-2 text-center text-xs text-zinc-600">{row.service4}</td>
                    <td
                      className={`bg-oo-accent/10 px-3 py-2 text-center text-xs font-semibold ${
                        row.optOutOneHighlight ? "border-l border-oo-accent/40 text-zinc-900" : "text-zinc-900"
                      }`}
                    >
                      {row.optOutOne}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="mt-8 rounded-3xl border border-zinc-200 bg-oo-warm p-6">
          <h3 className="mb-3 text-center font-heading text-xl font-bold text-zinc-900">Why Choose OptOutOne?</h3>
          <div className="mt-4 grid gap-4 md:grid-cols-2">
            {[
              {
                title: "Visual Proof & Transparency",
                body: "See before/after screenshots of your data removal. No black box - complete transparency.",
              },
              {
                title: "DMCA & Content Protection",
                body: "The only service combining data removal with creator/content protection in one subscription.",
              },
              {
                title: "Unified Family Dashboard",
                body: "Manage privacy for your entire family from one dashboard - no separate accounts needed.",
              },
              {
                title: "Premium Support",
                body: "Dedicated Case Managers for Executive tier. Fast response times and personalized assistance.",
              },
              {
                title: "Comprehensive Coverage",
                body: "Up to 800+ data brokers including global, niche, and financial sites (Executive tier).",
              },
              {
                title: "Competitive Pricing",
                body: "Premium quality at accessible prices. Executive tier at $199.99/month vs. competitors' $3k+/year.",
              },
            ].map((item) => (
              <div key={item.title} className="flex items-start">
                <svg className="mr-3 mt-1 h-6 w-6 flex-shrink-0 text-oo-slate" fill="currentColor" viewBox="0 0 20 20">
                  <path
                    fillRule="evenodd"
                    d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z"
                    clipRule="evenodd"
                  />
                </svg>
                <div>
                  <h4 className="mb-1 font-semibold text-zinc-900">{item.title}</h4>
                  <p className="text-sm text-zinc-600">{item.body}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
