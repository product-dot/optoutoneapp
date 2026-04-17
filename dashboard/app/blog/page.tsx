import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";

export default function BlogPage() {
  return (
    <main className="min-h-screen bg-oo-canvas">
      <Navbar />
      <div className="mx-auto max-w-7xl px-4 py-24 sm:px-6 lg:px-8">
        <div className="mb-16 text-center">
          <h1 className="mb-4 text-4xl font-bold text-zinc-900 sm:text-5xl">Privacy Blog</h1>
          <p className="mx-auto max-w-2xl text-lg text-zinc-600 sm:text-xl">
            Stay informed about privacy protection, data broker removal, and online security best practices.
          </p>
        </div>

        <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-3">
          <article className="overflow-hidden rounded-3xl border border-zinc-200 bg-white shadow-sm transition hover:border-zinc-300 hover:shadow-md">
            <div className="h-48 border-b border-zinc-200 bg-oo-warm" />
            <div className="p-6">
              <div className="mb-2 text-sm text-zinc-500">Coming Soon</div>
              <h2 className="mb-2 text-xl font-semibold text-zinc-900">Understanding Data Brokers</h2>
              <p className="text-zinc-600">Learn how data brokers collect and sell your personal information...</p>
            </div>
          </article>

          <article className="overflow-hidden rounded-3xl border border-zinc-200 bg-white shadow-sm transition hover:border-zinc-300 hover:shadow-md">
            <div className="h-48 border-b border-zinc-200 bg-oo-warm" />
            <div className="p-6">
              <div className="mb-2 text-sm text-zinc-500">Coming Soon</div>
              <h2 className="mb-2 text-xl font-semibold text-zinc-900">DMCA Takedowns Explained</h2>
              <p className="text-zinc-600">A comprehensive guide to protecting your content online...</p>
            </div>
          </article>

          <article className="overflow-hidden rounded-3xl border border-zinc-200 bg-white shadow-sm transition hover:border-zinc-300 hover:shadow-md">
            <div className="h-48 border-b border-zinc-200 bg-oo-warm" />
            <div className="p-6">
              <div className="mb-2 text-sm text-zinc-500">Coming Soon</div>
              <h2 className="mb-2 text-xl font-semibold text-zinc-900">Family Privacy Protection</h2>
              <p className="text-zinc-600">How to protect your entire family&apos;s digital footprint...</p>
            </div>
          </article>
        </div>
      </div>
      <Footer />
    </main>
  );
}
