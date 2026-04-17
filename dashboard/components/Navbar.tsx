"use client";

import Link from "next/link";
import { useState, type SVGProps } from "react";

import { BrandLogo } from "@/components/BrandLogo";

function IconChevronDown(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 20 20" fill="currentColor" aria-hidden className="h-4 w-4 opacity-60" {...props}>
      <path
        fillRule="evenodd"
        d="M5.23 7.21a.75.75 0 011.06.02L10 11.168l3.71-3.94a.75.75 0 111.08 1.04l-4.24 4.5a.75.75 0 01-1.08 0l-4.24-4.5a.75.75 0 01.02-1.06z"
        clipRule="evenodd"
      />
    </svg>
  );
}

export default function Navbar() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <nav className="sticky top-0 z-50 px-4 pt-4 pb-3">
      <div className="mx-auto flex h-[3.75rem] max-w-6xl items-center justify-between gap-4 rounded-full border border-zinc-200/90 bg-white/95 px-4 pl-6 pr-5 shadow-[0_8px_30px_rgb(0,0,0,0.06)] backdrop-blur-md sm:px-8">
        <BrandLogo />

        <div className="hidden flex-1 items-center justify-center gap-1 lg:flex">
          <span className="inline-flex cursor-default items-center gap-0.5 rounded-full px-3 py-2 text-sm font-medium text-zinc-600">
            Product
            <IconChevronDown />
          </span>
          <span className="inline-flex cursor-default items-center gap-0.5 rounded-full px-3 py-2 text-sm font-medium text-zinc-600">
            How it works
            <IconChevronDown />
          </span>
          <Link
            href="/#features"
            className="rounded-full px-3 py-2 text-sm font-medium text-zinc-600 transition hover:bg-zinc-100 hover:text-zinc-900"
          >
            Features
          </Link>
          <Link
            href="/#pricing"
            className="rounded-full px-3 py-2 text-sm font-medium text-zinc-600 transition hover:bg-zinc-100 hover:text-zinc-900"
          >
            Pricing
          </Link>
          <Link
            href="/blog"
            className="rounded-full px-3 py-2 text-sm font-medium text-zinc-600 transition hover:bg-zinc-100 hover:text-zinc-900"
          >
            Blog
          </Link>
        </div>

        <div className="hidden items-center gap-3 sm:flex">
          <button
            type="button"
            className="rounded-full p-2 text-zinc-500 transition hover:bg-zinc-100 hover:text-zinc-900"
            aria-label="Search"
          >
            <svg className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
          </button>
          <Link href="/dashboard/login" className="px-2 text-sm font-medium text-zinc-700 hover:text-zinc-900">
            Sign in
          </Link>
          <Link
            href="/signup"
            className="rounded-full bg-oo-accent px-5 py-2.5 text-sm font-semibold text-oo-slate shadow-sm transition hover:brightness-[0.97]"
          >
            Get started
          </Link>
        </div>

        <button
          type="button"
          className="rounded-2xl p-2 text-zinc-600 lg:hidden"
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          aria-expanded={mobileMenuOpen}
          aria-label="Toggle menu"
        >
          <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
          </svg>
        </button>
      </div>

      {mobileMenuOpen && (
        <div className="mx-4 mt-2 rounded-3xl border border-zinc-200 bg-white shadow-xl lg:hidden">
          <div className="space-y-1 px-4 py-4">
            <Link
              href="/#features"
              className="block rounded-2xl px-3 py-2 text-sm font-medium text-zinc-700 hover:bg-zinc-50"
              onClick={() => setMobileMenuOpen(false)}
            >
              Features
            </Link>
            <Link
              href="/#pricing"
              className="block rounded-2xl px-3 py-2 text-sm font-medium text-zinc-700 hover:bg-zinc-50"
              onClick={() => setMobileMenuOpen(false)}
            >
              Pricing
            </Link>
            <Link
              href="/blog"
              className="block rounded-2xl px-3 py-2 text-sm font-medium text-zinc-700 hover:bg-zinc-50"
              onClick={() => setMobileMenuOpen(false)}
            >
              Blog
            </Link>
            <Link
              href="/dashboard/login"
              className="block rounded-2xl px-3 py-2 text-sm font-medium text-zinc-700 hover:bg-zinc-50"
              onClick={() => setMobileMenuOpen(false)}
            >
              Sign in
            </Link>
            <Link
              href="/signup"
              className="mt-2 block rounded-full bg-oo-accent px-4 py-2.5 text-center text-sm font-semibold text-oo-slate"
              onClick={() => setMobileMenuOpen(false)}
            >
              Get started
            </Link>
          </div>
        </div>
      )}
    </nav>
  );
}
