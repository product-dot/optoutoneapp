import HowItWorks from "./HowItWorks";

export default function Benefits() {
  const benefits = [
    {
      title: "Screenshot Proof",
      description:
        "See visual evidence of your data removal with before and after screenshots. No black boxes, just transparency.",
      icon: (
        <svg className="h-8 w-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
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
      title: "Automated Removal",
      description:
        "Continuous scanning and opt-out submission across 150-800+ data brokers. Set it and forget it.",
      icon: (
        <svg className="h-8 w-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
        </svg>
      ),
    },
    {
      title: "Family Protection",
      description:
        "Unified dashboard to manage privacy for your entire family - spouse, children, and dependents.",
      icon: (
        <svg className="h-8 w-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z"
          />
        </svg>
      ),
    },
  ];

  return (
    <section className="bg-oo-warm py-12 sm:py-16 md:py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mb-8 text-center sm:mb-12 md:mb-16">
          <h2 className="mb-3 font-heading text-2xl font-bold text-zinc-900 sm:mb-4 sm:text-3xl md:text-4xl">
            What You Get
          </h2>
          <div className="mx-auto mb-4 h-1 w-24 rounded-full bg-oo-accent sm:mb-6" />
          <p className="mx-auto max-w-2xl px-4 text-base text-zinc-600 sm:text-lg md:text-xl">
            Everything you need to take control of your online privacy
          </p>
        </div>

        <div className="grid gap-6 sm:grid-cols-2 sm:gap-8 md:grid-cols-3">
          {benefits.map((benefit, index) => (
            <div
              key={index}
              className="group rounded-3xl border border-zinc-200 bg-white p-6 text-center shadow-sm transition duration-300 hover:border-zinc-300 hover:shadow-md sm:p-8"
            >
              <div className="mb-4 flex justify-center transition-transform group-hover:scale-105">
                <div className="rounded-3xl border border-zinc-200 bg-white p-3 text-zinc-700 transition group-hover:border-zinc-300">
                  {benefit.icon}
                </div>
              </div>
              <h3 className="mb-2 font-heading text-lg font-semibold text-zinc-900 sm:mb-3 sm:text-xl">
                {benefit.title}
              </h3>
              <p className="text-sm text-zinc-600 sm:text-base">{benefit.description}</p>
            </div>
          ))}
        </div>

        <HowItWorks />
      </div>
    </section>
  );
}
