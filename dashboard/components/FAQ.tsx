"use client";

import { useState } from "react";

export default function FAQ() {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  const faqs = [
    {
      question: "How does OptOutOne verify that my data was actually removed?",
      answer:
        'Unlike competitors, OptOutOne provides screenshot proof for Premium and Executive tiers. We capture timestamped "before" and "after" screenshots of your profile pages, giving you visual evidence that your data was successfully removed.',
    },
    {
      question: "How many data broker sites does OptOutOne monitor?",
      answer:
        "Coverage depends on your tier: Core monitors ~150 core people search sites, Premium covers ~400 marketing and aggregator sites, and Executive scans ~800+ global, niche, and financial data brokers.",
    },
    {
      question: "Can I protect my entire family with one subscription?",
      answer:
        "Yes! Premium and Executive tiers include family protection. Premium includes 4 user seats with a unified dashboard, and Executive includes 6 seats. You can manage privacy for your spouse, children, and dependents all in one place.",
    },
    {
      question: "What is the difference between DIY DMCA and Managed DMCA?",
      answer:
        "Core tier includes a DIY toolkit with legal templates you can use yourself. Premium includes 3 managed DMCA takedowns per year where we handle the process. Executive includes unlimited managed DMCA takedowns with dedicated case manager support.",
    },
    {
      question: "How often does OptOutOne scan for my information?",
      answer:
        "Scan frequency varies by tier: Core scans quarterly, Premium scans monthly, and Executive scans weekly or continuously for maximum protection.",
    },
    {
      question: "What happens if a data broker refuses to remove my information?",
      answer:
        "For Premium and Executive tiers, our team will escalate persistent cases. Executive tier users have access to a dedicated Case Manager who can provide manual remediation and legal guidance for complex situations.",
    },
  ];

  return (
    <section className="border-t border-zinc-200 bg-oo-warm py-16 sm:py-20 md:py-24">
      <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
        <h2 className="font-heading text-center text-3xl font-bold tracking-tight text-zinc-900 sm:text-4xl md:text-5xl">
          Frequently asked questions
        </h2>
        <p className="mx-auto mt-4 max-w-xl text-center text-base text-zinc-600 sm:text-lg">
          Common questions about privacy protection and data removal
        </p>

        <div className="mt-12 divide-y divide-zinc-200 border-t border-zinc-200">
          {faqs.map((faq, index) => (
            <div key={index} className="py-0">
              <button
                type="button"
                className="flex w-full items-center justify-between gap-6 py-5 text-left transition hover:text-zinc-600"
                onClick={() => setOpenIndex(openIndex === index ? null : index)}
                aria-expanded={openIndex === index}
              >
                <span className="font-heading text-base font-semibold text-zinc-900 sm:text-lg">{faq.question}</span>
                <svg
                  className={`h-5 w-5 flex-shrink-0 text-zinc-400 transition-transform duration-200 ${
                    openIndex === index ? "rotate-180" : ""
                  }`}
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                  aria-hidden
                >
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                </svg>
              </button>
              {openIndex === index && (
                <div className="pb-5 pr-10">
                  <p className="text-sm leading-relaxed text-zinc-600 sm:text-base">{faq.answer}</p>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
