import Link from "next/link";

export default function Hero() {
  return (
    <section className="relative overflow-hidden bg-oo-canvas py-12 sm:py-16 md:py-20 lg:py-28">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid items-center gap-16 lg:grid-cols-2">
          <div className="space-y-8">
            <div className="space-y-6">
              <h1 className="font-heading text-3xl font-bold leading-[1.1] tracking-tight text-zinc-900 sm:text-4xl md:text-5xl lg:text-6xl xl:text-7xl">
                Remove your personal information from{" "}
                <span className="text-zinc-900">data brokers</span>
              </h1>
              <p className="max-w-2xl text-base leading-relaxed text-zinc-600 sm:text-lg md:text-xl lg:text-2xl">
                Automated privacy protection with verifiable proof. Get screenshot evidence of your data removal from
                150-800+ brokers. Protect yourself and your family.
              </p>
            </div>

            <div>
              <Link
                href="/signup"
                className="inline-flex items-center justify-center rounded-full bg-oo-accent px-8 py-3 text-sm font-semibold text-oo-slate shadow-md transition hover:brightness-[0.97] sm:text-base"
              >
                <span className="flex items-center justify-center gap-2">
                  <span className="hidden sm:inline">Start protecting your privacy</span>
                  <span className="sm:hidden">Get started</span>
                  <svg className="h-4 w-4 sm:h-5 sm:w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7l5 5m0 0l-5 5m5-5H6" />
                  </svg>
                </span>
              </Link>
            </div>

            <div className="flex items-center gap-4 border-t border-zinc-200 pt-6 sm:gap-8 md:gap-10">
              <div>
                <div className="text-2xl font-bold tabular-nums text-zinc-900 sm:text-3xl">150-800+</div>
                <div className="text-xs text-zinc-500 sm:text-sm">Data brokers monitored</div>
              </div>
              <div className="h-10 w-px bg-zinc-200 sm:h-12" />
              <div>
                <div className="text-2xl font-bold tabular-nums text-zinc-900 sm:text-3xl">94%</div>
                <div className="text-xs text-zinc-500 sm:text-sm">Removal success rate</div>
              </div>
            </div>
          </div>

          <div className="relative">
            <div className="relative overflow-hidden rounded-4xl border border-zinc-200 bg-oo-warm shadow-sm">
              <div className="relative flex aspect-[4/3] cursor-pointer items-center justify-center bg-oo-warm/80">
                <div className="relative z-10 p-8 text-center">
                  <div className="mx-auto mb-4 flex h-20 w-20 items-center justify-center rounded-full border border-zinc-200 bg-white shadow-sm transition-transform group-hover:scale-105">
                    <svg className="h-10 w-10 text-zinc-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"
                      />
                    </svg>
                  </div>
                  <p className="font-semibold text-zinc-900">Product image</p>
                  <p className="mt-2 text-sm text-zinc-500">Add your hero image here</p>
                </div>
              </div>
            </div>

            <div className="absolute -bottom-8 -left-8 hidden transform rounded-4xl border border-zinc-200 bg-white p-6 shadow-lg transition-transform hover:scale-[1.02] md:block">
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-zinc-600">Privacy score</span>
                  <span className="text-2xl font-bold text-zinc-900">94/100</span>
                </div>
                <div className="h-2 overflow-hidden rounded-full border border-zinc-200 bg-zinc-100">
                  <div className="h-full rounded-full bg-oo-accent" style={{ width: "94%" }} />
                </div>
                <div className="space-y-2 border-t border-zinc-100 pt-4">
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-zinc-600">Profiles removed</span>
                    <span className="font-semibold text-zinc-900">342</span>
                  </div>
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-zinc-600">Active scans</span>
                    <span className="font-semibold text-zinc-900">156</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
