export default function Features() {
  const features = [
    {
      title: "Visual Verification Engine",
      description: "Before and after screenshot evidence of data removal (Premium/Executive tiers)",
      icon: (
        <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"
          />
        </svg>
      ),
    },
    {
      title: "DMCA & Content Protection",
      description: "Specialized legal takedowns for non-consensual media, leaks, and stolen creator content",
      icon: (
        <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z"
          />
        </svg>
      ),
    },
    {
      title: "Family-First Architecture",
      description: "Unified dashboard to manage privacy for spouses, children, and dependents",
      icon: (
        <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z"
          />
        </svg>
      ),
    },
    {
      title: "Executive Concierge",
      description: "Dedicated Case Managers for complex privacy threats and manual remediation",
      icon: (
        <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"
          />
        </svg>
      ),
    },
    {
      title: "Automated Scanning",
      description: "Continuous monitoring across 150-800+ data brokers with automated opt-out submission",
      icon: (
        <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
        </svg>
      ),
    },
    {
      title: "Privacy Score Dashboard",
      description: "Real-time visual gauge showing your privacy protection status and progress",
      icon: (
        <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z"
          />
        </svg>
      ),
    },
  ];

  return (
    <section id="features" className="bg-white py-12 sm:py-16 md:py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mb-8 text-center sm:mb-12 md:mb-16">
          <h2 className="mb-3 font-heading text-2xl font-bold text-zinc-900 sm:mb-4 sm:text-3xl md:text-4xl">
            Features You&apos;ll Love
          </h2>
          <div className="mx-auto mb-4 h-1 w-24 rounded-full bg-oo-accent sm:mb-6" />
          <p className="mx-auto max-w-2xl px-4 text-base text-zinc-600 sm:text-lg md:text-xl">
            How OptOutOne is better than everyone else on the market
          </p>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 sm:gap-6 lg:grid-cols-3">
          {features.map((feature, index) => (
            <div
              key={index}
              className="group relative overflow-hidden rounded-3xl border border-zinc-200 bg-white p-4 shadow-sm transition hover:border-zinc-300 hover:shadow-md sm:p-6"
            >
              <div className="relative z-10 mb-4 inline-flex rounded-3xl border border-zinc-200 bg-white p-3 text-zinc-700 transition group-hover:scale-105">
                {feature.icon}
              </div>
              <h3 className="relative z-10 mb-2 font-heading text-lg font-semibold text-zinc-900">{feature.title}</h3>
              <p className="relative z-10 text-sm leading-relaxed text-zinc-600">{feature.description}</p>
            </div>
          ))}
        </div>

        <div className="mt-16 overflow-hidden rounded-3xl border border-zinc-200 bg-white shadow-md">
          <div className="relative flex aspect-[16/10] cursor-pointer items-center justify-center bg-white">
            <div className="relative z-10 p-8 text-center">
              <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full border border-zinc-200 bg-white transition-transform group-hover:scale-110">
                <svg className="h-8 w-8 text-zinc-700" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                  />
                </svg>
              </div>
              <p className="text-lg font-semibold text-zinc-900">Dashboard Preview</p>
              <p className="mt-2 text-sm text-zinc-500">Add your dashboard screenshot here</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
