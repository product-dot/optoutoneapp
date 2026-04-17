"use client";

import { usePathname, useRouter } from "next/navigation";
import { useEffect, type ReactNode } from "react";

import { AuthProvider, useAuth } from "@/contexts/AuthContext";
import { getAccessToken } from "@/lib/auth";

import { DashboardSidebar } from "./DashboardSidebar";

const PUBLIC_PREFIXES = ["/dashboard/login", "/dashboard/join"];

function isPublicPath(pathname: string | null): boolean {
  if (!pathname) return false;
  return PUBLIC_PREFIXES.some((p) => pathname === p || pathname.startsWith(`${p}/`));
}

function AuthGate({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { loading } = useAuth();

  useEffect(() => {
    if (isPublicPath(pathname)) return;
    if (!loading && !getAccessToken()) {
      router.replace("/dashboard/login");
    }
  }, [pathname, loading, router]);

  if (isPublicPath(pathname)) {
    return <div className="min-h-screen bg-oo-canvas">{children}</div>;
  }

  if (loading || !getAccessToken()) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-oo-canvas text-sm text-zinc-600">
        {loading ? "Loading session…" : "Redirecting…"}
      </div>
    );
  }

  return (
    <div className="flex min-h-screen flex-col md:flex-row">
      <DashboardSidebar />
      <div className="flex min-h-0 min-w-0 flex-1 flex-col bg-oo-canvas">{children}</div>
    </div>
  );
}

export function DashboardClientLayout({ children }: { children: ReactNode }) {
  return (
    <AuthProvider>
      <AuthGate>{children}</AuthGate>
    </AuthProvider>
  );
}
