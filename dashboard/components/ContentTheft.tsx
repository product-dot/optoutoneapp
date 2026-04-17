import Link from "next/link";

export default function ContentTheft() {
  const platforms = [
    { name: "Wish", icon: "🛒", description: "Your images and videos are used to sell counterfeit products" },
    { name: "Shein", icon: "👗", description: "Fashion creators' photos stolen for unauthorized product listings" },
    { name: "AliExpress", icon: "📦", description: "Your content appears in product ads without permission" },
    { name: "Temu", icon: "🛍️", description: "Creator content used to promote knockoff products" },
  ];

  const issues = [
    {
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
      title: "Stolen Images & Videos",
      description:
        "Your YouTube thumbnails, Instagram photos, and TikTok videos are scraped and used in product listings without your knowledge or consent.",
    },
    {
      icon: (
        <svg className="h-8 w-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
          />
        </svg>
      ),
      title: "Lost Revenue",
      description:
        "Your content drives sales for products you never endorsed, while you receive zero compensation or credit.",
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
        "Fans think you're endorsing low-quality products, damaging your brand and credibility as a creator.",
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
      title: "Legal Complications",
      description:
        "Proving ownership and filing DMCA takedowns across multiple international platforms is time-consuming and expensive.",
    },
  ];

  return (
    <section className="bg-white py-12 sm:py-16 md:py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mb-8 text-center sm:mb-12 md:mb-16">
          <h2 className="mb-3 px-4 font-heading text-2xl font-bold text-zinc-900 sm:mb-4 sm:text-3xl md:text-4xl">
            Your Content is Being <span className="text-zinc-900">Stolen and Sold</span>
          </h2>
          <div className="mx-auto mb-4 h-1 w-24 rounded-full bg-oo-accent sm:mb-6" />
          <p className="mx-auto max-w-3xl px-4 text-base leading-relaxed text-zinc-600 sm:text-lg md:text-xl">
            YouTubers, creators, and artists are losing control of their content. Your images, videos, and likeness are
            being stolen and used to promote products on e-commerce platforms without your consent—and without you seeing
            a dime.
          </p>
        </div>

        <div className="mb-8 sm:mb-12 md:mb-16">
          <h3 className="mb-6 px-4 text-center font-heading text-xl font-bold text-zinc-900 sm:mb-8 sm:text-2xl">
            Where Your Content Appears Without Permission
          </h3>
          <div className="grid gap-4 sm:grid-cols-2 sm:gap-6 md:grid-cols-4">
            {platforms.map((platform, index) => (
              <div
                key={index}
                className="group rounded-3xl border border-zinc-200 bg-white p-6 text-center transition hover:border-zinc-300 hover:shadow-sm"
              >
                <div className="mb-4 text-5xl transition-transform group-hover:scale-105">{platform.icon}</div>
                <h4 className="mb-2 font-heading font-semibold text-zinc-900">{platform.name}</h4>
                <p className="text-sm text-zinc-600">{platform.description}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="mb-8 grid gap-4 sm:mb-12 sm:grid-cols-2 sm:gap-6 lg:grid-cols-4">
          {issues.map((issue, index) => (
            <div
              key={index}
              className="group rounded-3xl border border-zinc-200 bg-white p-6 shadow-sm transition hover:shadow-md"
            >
              <div className="mb-4 inline-flex rounded-3xl border border-zinc-200 bg-white p-3 text-zinc-700 transition group-hover:scale-105">
                {issue.icon}
              </div>
              <h3 className="mb-2 font-heading text-lg font-semibold text-zinc-900">{issue.title}</h3>
              <p className="text-sm leading-relaxed text-zinc-600">{issue.description}</p>
            </div>
          ))}
        </div>

        <div className="mb-12 rounded-3xl border border-zinc-200 bg-white p-8 md:p-12">
          <div className="mx-auto max-w-4xl">
            <div className="flex flex-col items-start gap-6 sm:flex-row">
              <div className="flex-shrink-0">
                <div className="flex h-16 w-16 items-center justify-center rounded-full bg-oo-warm text-2xl text-zinc-900">
                  ⚠️
                </div>
              </div>
              <div>
                <h3 className="mb-4 font-heading text-2xl font-bold text-zinc-900">Real-World Impact</h3>
                <p className="mb-4 leading-relaxed text-zinc-700">
                  A popular beauty YouTuber discovered her product review videos were being used to sell counterfeit makeup
                  on Wish. Her face and content appeared in hundreds of listings, making it appear she endorsed products she
                  had never even seen. It took months of DMCA takedowns to remove them all—and new ones kept appearing.
                </p>
                <p className="text-sm italic text-zinc-600">
                  &ldquo;I spent more time filing takedowns than creating content. OptOutOne&apos;s DMCA service saved me
                  hundreds of hours.&rdquo;
                </p>
              </div>
            </div>
          </div>
        </div>

        <div className="text-center">
          <div className="mx-auto max-w-3xl rounded-3xl border border-zinc-200 bg-white px-4 py-4 shadow-sm sm:px-8 sm:py-6">
            <h3 className="mb-3 font-heading text-xl font-bold text-zinc-900 sm:mb-4 sm:text-2xl">
              Protect Your Content with Automated DMCA Takedowns
            </h3>
            <p className="mb-4 text-sm leading-relaxed text-zinc-600 sm:mb-6 sm:text-base">
              OptOutOne&apos;s Executive tier includes unlimited managed DMCA takedowns. We handle the entire
              process—from finding stolen content to filing takedown notices—so you can focus on creating.
            </p>
            <div className="flex flex-col justify-center gap-3 sm:flex-row sm:gap-4">
              <Link
                href="/signup"
                className="inline-block rounded-full bg-oo-accent px-6 py-2.5 font-sans text-sm font-semibold text-oo-slate shadow-md transition hover:brightness-[0.97] sm:px-8 sm:py-3 sm:text-base"
              >
                View Executive Tier
              </Link>
              <Link
                href="/#features"
                className="inline-block rounded-full border-2 border-zinc-900 bg-transparent px-6 py-2.5 font-sans text-sm font-semibold text-zinc-900 transition hover:bg-zinc-900 hover:text-white sm:px-8 sm:py-3 sm:text-base"
              >
                Learn About DMCA Protection
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
