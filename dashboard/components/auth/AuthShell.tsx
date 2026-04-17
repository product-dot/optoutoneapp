import Link from "next/link";
import type { ReactNode } from "react";

import { BrandLogo } from "@/components/BrandLogo";

type AuthShellProps = {
  title: string;
  subtitle?: string;
  children: ReactNode;
};

export function AuthShell({ title, subtitle, children }: AuthShellProps) {
  return (
    <div className="mx-auto flex min-h-screen w-full max-w-lg flex-col justify-center px-4 py-12 sm:px-6 lg:px-8">
      <div className="mb-8 text-center">
        <div className="flex justify-center">
          <BrandLogo subtitle />
        </div>
        <h1 className="mt-6 font-heading text-3xl font-bold text-zinc-900">{title}</h1>
        {subtitle ? <p className="mt-2 text-zinc-600">{subtitle}</p> : null}
        <div className="mx-auto mt-4 h-1 w-24 rounded-full bg-oo-accent" />
      </div>

      <div className="rounded-3xl border border-zinc-200 bg-white p-6 shadow-sm sm:p-8">{children}</div>

      <p className="mt-8 text-center text-xs text-zinc-500">
        <Link href="/" className="text-zinc-700 hover:underline">
          ← Back to home
        </Link>
      </p>
    </div>
  );
}
