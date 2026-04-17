import Link from "next/link";

export default function DigitalFootprint() {
  const dangers = [
    {
      icon: (
        <svg className="h-8 w-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"
          />
        </svg>
      ),
      title: "Identity Theft",
      description:
        "Your exposed personal information makes you vulnerable to identity theft and financial fraud.",
    },
    {
      icon: (
        <svg className="h-8 w-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"
          />
        </svg>
      ),
      title: "Stalking & Harassment",
      description:
        "Your address, phone number, and family details are easily accessible to anyone online.",
    },
    {
      icon: (
        <svg className="h-8 w-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"
          />
        </svg>
      ),
      title: "Targeted Scams",
      description:
        "Scammers use your personal data to create convincing phishing attacks and fraudulent schemes.",
    },
    {
      icon: (
        <svg className="h-8 w-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
          />
        </svg>
      ),
      title: "Reputation Damage",
      description:
        "Inaccurate or outdated information can harm your professional reputation and relationships.",
    },
    {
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
      title: "Family Exposure",
      description:
        "Your family members' information is also at risk, including children and elderly relatives.",
    },
    {
      icon: (
        <svg className="h-8 w-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
        </svg>
      ),
      title: "Continuous Exposure",
      description:
        "Data brokers continuously collect and resell your information, making removal an ongoing battle.",
    },
  ];

  return (
    <section className="bg-oo-warm py-12 sm:py-16 md:py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mb-8 text-center sm:mb-12 md:mb-16">
          <h2 className="mb-3 px-4 font-heading text-2xl font-bold text-zinc-900 sm:mb-4 sm:text-3xl md:text-4xl">
            Your Digital Footprint Can Be <span className="text-zinc-900">More Vast Than You Think</span>
          </h2>
          <div className="mx-auto mb-4 h-1 w-24 rounded-full bg-oo-accent sm:mb-6" />
          <p className="mx-auto max-w-3xl px-4 text-base leading-relaxed text-zinc-600 sm:text-lg md:text-xl">
            Every search, purchase, and online interaction leaves a trace. Data brokers collect and sell your personal
            information, creating a permanent digital footprint that puts you and your family at risk.
          </p>
        </div>

        <div className="mb-8 grid gap-4 sm:mb-12 sm:grid-cols-2 sm:gap-6 lg:grid-cols-3">
          {dangers.map((danger, index) => (
            <div
              key={index}
              className="group rounded-3xl border border-zinc-200 bg-white p-6 shadow-sm transition hover:shadow-md"
            >
              <div className="mb-4 inline-flex rounded-3xl border border-zinc-200 bg-white p-3 text-zinc-700 transition group-hover:scale-105">
                {danger.icon}
              </div>
              <h3 className="mb-2 font-heading text-lg font-semibold text-zinc-900">{danger.title}</h3>
              <p className="text-sm leading-relaxed text-zinc-600">{danger.description}</p>
            </div>
          ))}
        </div>

        <div className="rounded-3xl border border-zinc-200 bg-white p-6 shadow-sm sm:p-8">
          <div className="grid gap-6 text-center sm:grid-cols-3 sm:gap-8">
            <div>
              <div className="mb-2 font-heading text-2xl font-bold text-zinc-900 sm:text-3xl md:text-4xl">150-800+</div>
              <div className="text-xs font-medium text-zinc-700 sm:text-sm">Data Broker Sites</div>
              <div className="mt-1 text-xs text-zinc-500">Selling your information</div>
            </div>
            <div>
              <div className="mb-2 font-heading text-2xl font-bold text-zinc-900 sm:text-3xl md:text-4xl">$2.1B</div>
              <div className="text-xs font-medium text-zinc-700 sm:text-sm">Industry Revenue</div>
              <div className="mt-1 text-xs text-zinc-500">From selling personal data</div>
            </div>
            <div>
              <div className="mb-2 font-heading text-2xl font-bold text-zinc-900 sm:text-3xl md:text-4xl">24/7</div>
              <div className="text-xs font-medium text-zinc-700 sm:text-sm">Continuous Monitoring</div>
              <div className="mt-1 text-xs text-zinc-500">Your data is always being collected</div>
            </div>
          </div>
        </div>

        <div className="mt-8 text-center sm:mt-12">
          <div className="inline-block rounded-3xl border border-zinc-200 bg-white px-4 py-4 shadow-sm sm:px-8 sm:py-6">
            <p className="mb-3 text-base text-zinc-700 sm:mb-4 sm:text-lg">
              <span className="font-heading font-bold text-zinc-900">Don&apos;t wait until it&apos;s too late.</span>{" "}
              Take control of your digital footprint today.
            </p>
            <Link
              href="/signup"
              className="inline-block rounded-full bg-oo-accent px-6 py-2.5 font-sans text-sm font-semibold text-oo-slate shadow-md transition hover:brightness-[0.97] sm:px-8 sm:py-3 sm:text-base"
            >
              Protect Your Privacy Now
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
