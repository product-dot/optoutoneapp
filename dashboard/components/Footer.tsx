import Link from "next/link";
import Image from "next/image";

import { BrandLogo } from "@/components/BrandLogo";

export default function Footer() {
  return (
    <footer className="rounded-t-3xl border-t border-zinc-800 bg-oo-slate py-12 text-zinc-100 sm:py-16">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mb-6 grid gap-6 sm:mb-8 sm:grid-cols-2 sm:gap-8 md:grid-cols-4">
          <div>
            <div className="mb-4">
              <BrandLogo variant="inverse" />
            </div>
            <p className="mb-4 text-sm text-zinc-400">
              Automated privacy protection with verifiable proof. Take control of your online privacy.
            </p>
            <div className="mb-4">
              <p className="mb-2 text-xs font-semibold text-zinc-200">🔒 Bank Level Encryption</p>
              <p className="text-xs text-zinc-400">
                Your data is protected with AES-256 encryption, the same standard used by banks.
              </p>
            </div>
          </div>

          <div>
            <h3 className="mb-4 font-semibold text-white">Legal</h3>
            <ul className="space-y-2 text-sm text-zinc-400">
              <li>
                <Link href="#" className="transition hover:text-white">
                  Privacy Policy
                </Link>
              </li>
              <li>
                <Link href="#" className="transition hover:text-white">
                  Terms of Service
                </Link>
              </li>
              <li>
                <Link href="#" className="transition hover:text-white">
                  Cookie Policy
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="mb-4 font-semibold text-white">Menu</h3>
            <ul className="space-y-2 text-sm text-zinc-400">
              <li>
                <Link href="/#features" className="transition hover:text-white">
                  Features
                </Link>
              </li>
              <li>
                <Link href="/#pricing" className="transition hover:text-white">
                  Pricing
                </Link>
              </li>
              <li>
                <Link href="/blog" className="transition hover:text-white">
                  Blog
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="mb-4 font-semibold text-white">Social Media</h3>
            <div className="flex space-x-4">
              <a href="#" className="text-zinc-400 transition hover:text-white">
                <svg className="h-6 w-6" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" />
                </svg>
              </a>
              <a href="#" className="text-zinc-400 transition hover:text-white">
                <svg className="h-6 w-6" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M23.953 4.57a10 10 0 01-2.825.775 4.958 4.958 0 002.163-2.723c-.951.555-2.005.959-3.127 1.184a4.92 4.92 0 00-8.384 4.482C7.69 8.095 4.067 6.13 1.64 3.162a4.822 4.822 0 00-.666 2.475c0 1.71.87 3.213 2.188 4.096a4.904 4.904 0 01-2.228-.616v.06a4.923 4.923 0 003.946 4.827 4.996 4.996 0 01-2.212.085 4.936 4.936 0 004.604 3.417 9.867 9.867 0 01-6.102 2.105c-.39 0-.779-.023-1.17-.067a13.995 13.995 0 007.557 2.209c9.053 0 13.998-7.496 13.998-13.985 0-.21 0-.42-.015-.63A9.935 9.935 0 0024 4.59z" />
                </svg>
              </a>
              <a href="#" className="text-zinc-400 transition hover:text-white">
                <svg className="h-6 w-6" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z" />
                </svg>
              </a>
            </div>
          </div>
        </div>

        <div className="border-t border-white/10 pt-6 sm:pt-8">
          <div className="mb-6 flex flex-col items-center justify-center gap-6 sm:mb-8 sm:flex-row sm:gap-8">
            <div className="text-center sm:text-left">
              <p className="mb-2 text-sm font-semibold text-zinc-200">Compliance & Security</p>
              <p className="text-xs text-zinc-400">GDPR Compliant • Bank Level Encryption</p>
            </div>
            <div className="flex items-center justify-center">
              <Image
                src="/image.png"
                alt="GDPR Compliance Badge"
                width={120}
                height={120}
                className="h-20 w-20 sm:h-24 sm:w-24 md:h-28 md:w-28"
              />
            </div>
          </div>
        </div>

        <div className="border-t border-white/10 pt-6 text-center text-sm text-zinc-500 sm:pt-8">
          <p>&copy; {new Date().getFullYear()} optoutone. All rights reserved.</p>
        </div>
      </div>
    </footer>
  );
}
