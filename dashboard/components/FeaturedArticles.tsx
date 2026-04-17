import Link from "next/link";

export default function FeaturedArticles() {
  const articles = [
    {
      id: 1,
      title: "Understanding Data Brokers",
      excerpt: "Learn how data brokers collect and sell your personal information, and why it matters for your privacy.",
      date: "2024-01-15",
      category: "Privacy Basics",
    },
    {
      id: 2,
      title: "DMCA Takedowns Explained",
      excerpt: "A comprehensive guide to protecting your content online with DMCA takedown notices.",
      date: "2024-01-10",
      category: "Content Protection",
    },
    {
      id: 3,
      title: "Family Privacy Protection",
      excerpt: "How to protect your entire family's digital footprint with unified privacy management.",
      date: "2024-01-05",
      category: "Family Safety",
    },
    {
      id: 4,
      title: "The Hidden Cost of Free Apps",
      excerpt: "Discover how free apps monetize your personal data and what you can do about it.",
      date: "2024-01-01",
      category: "Privacy Tips",
    },
    {
      id: 5,
      title: "Identity Theft Prevention Guide",
      excerpt: "Essential steps to protect yourself from identity theft in the digital age.",
      date: "2023-12-28",
      category: "Security",
    },
    {
      id: 6,
      title: "GDPR and Your Rights",
      excerpt: "Understanding your data protection rights under GDPR and how to exercise them.",
      date: "2023-12-20",
      category: "Legal",
    },
  ];

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
  };

  return (
    <section className="bg-oo-warm py-12 sm:py-16 md:py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mb-8 text-center sm:mb-12 md:mb-16">
          <h2 className="mb-3 font-heading text-2xl font-bold text-zinc-900 sm:mb-4 sm:text-3xl md:text-4xl">
            Featured Articles
          </h2>
          <div className="mx-auto mb-4 h-1 w-24 rounded-full bg-oo-accent sm:mb-6" />
          <p className="mx-auto max-w-2xl px-4 text-base text-zinc-600 sm:text-lg md:text-xl">
            Stay informed about privacy protection, data broker removal, and online security
          </p>
        </div>

        <div className="mb-8 grid gap-6 sm:mb-12 sm:grid-cols-2 sm:gap-8 lg:grid-cols-3">
          {articles.map((article) => (
            <Link
              key={article.id}
              href="/blog"
              className="group flex h-full flex-col overflow-hidden rounded-3xl border border-zinc-200 bg-white shadow-sm transition hover:border-zinc-300 hover:shadow-md"
            >
              <div className="h-40 border-b border-zinc-200 bg-white sm:h-48" />
              <div className="flex flex-1 flex-col p-4 sm:p-6">
                <div className="mb-2 flex items-center justify-between">
                  <span className="text-xs font-semibold text-zinc-900 sm:text-sm">{article.category}</span>
                  <span className="text-xs text-zinc-500">{formatDate(article.date)}</span>
                </div>
                <h3 className="mb-2 font-heading text-lg font-semibold text-zinc-900 sm:mb-3 sm:text-xl">
                  {article.title}
                </h3>
                <p className="mb-3 line-clamp-2 flex-1 text-sm text-zinc-600 sm:mb-4 sm:text-base">{article.excerpt}</p>
                <div className="flex items-center text-sm font-semibold text-zinc-900">
                  Read More
                  <svg
                    className="ml-2 h-4 w-4 transform transition-transform group-hover:translate-x-1"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7l5 5m0 0l-5 5m5-5H6" />
                  </svg>
                </div>
              </div>
            </Link>
          ))}
        </div>

        <div className="text-center">
          <Link
            href="/blog"
            className="inline-flex items-center justify-center rounded-full bg-oo-accent px-8 py-3 text-sm font-semibold text-oo-slate shadow-md transition hover:brightness-[0.97] sm:py-4 sm:text-base"
          >
            View All Articles
            <svg className="ml-2 h-4 w-4 sm:h-5 sm:w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7l5 5m0 0l-5 5m5-5H6" />
            </svg>
          </Link>
        </div>
      </div>
    </section>
  );
}
