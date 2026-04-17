"use client";

export default function HowItWorks() {
  const steps = [
    {
      number: "1",
      title: "Sign Up",
      description: "Create your account and provide your information",
      icon: (
        <svg className="h-8 w-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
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
      number: "2",
      title: "Scan",
      description: "We scan 150-800+ data broker sites for your information",
      icon: (
        <svg className="h-8 w-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
          />
        </svg>
      ),
    },
    {
      number: "3",
      title: "Remove",
      description: "Automated opt-out requests sent to all found brokers",
      icon: (
        <svg className="h-8 w-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
          />
        </svg>
      ),
    },
    {
      number: "4",
      title: "Verify",
      description: "Get screenshot proof of removal (Premium/Executive)",
      icon: (
        <svg className="h-8 w-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
          />
        </svg>
      ),
    },
  ];

  return (
    <div className="mt-20">
      <div className="mb-12 text-center">
        <h3 className="mb-2 font-heading text-3xl font-bold text-zinc-900">How It Works</h3>
        <p className="text-zinc-400">Simple, automated privacy protection in 4 steps</p>
      </div>

      <div className="relative">
        <div className="absolute left-0 right-0 top-1/2 z-0 hidden h-0.5 -translate-y-1/2 bg-zinc-700 md:block" />

        <div className="relative z-10 grid gap-6 md:grid-cols-4">
          {steps.map((step, index) => (
            <div key={index} className="relative">
              <div className="relative mb-6">
                <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full border border-zinc-200 bg-oo-warm shadow-sm">
                  <div className="flex h-16 w-16 items-center justify-center rounded-full bg-oo-slate font-heading text-2xl font-bold text-white shadow-inner">
                    {step.number}
                  </div>
                </div>
              </div>

              <div className="rounded-3xl border border-zinc-200 bg-white p-6 text-center shadow-sm">
                <div className="mb-3 flex justify-center text-zinc-700">{step.icon}</div>
                <h4 className="mb-2 font-heading font-semibold text-zinc-900">{step.title}</h4>
                <p className="text-sm text-zinc-600">{step.description}</p>
              </div>

              {index < steps.length - 1 && (
                <div className="absolute right-0 top-10 z-20 hidden -translate-y-1/2 translate-x-1/2 md:block">
                  <svg className="h-8 w-8 text-zinc-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7l5 5m0 0l-5 5m5-5H6" />
                  </svg>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
