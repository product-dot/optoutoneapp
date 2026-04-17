import { NextRequest, NextResponse } from "next/server";

/**
 * Explicit proxy to FastAPI. Next.js App Router can behave inconsistently with `next.config`
 * rewrites for client-side `fetch("/api/v1/...")`; this route always forwards to BACKEND_URL.
 */
export const dynamic = "force-dynamic";
export const runtime = "nodejs";

const backendUrl = (process.env.BACKEND_URL || "http://127.0.0.1:8001").replace(/\/$/, "");

function buildTarget(pathSegments: string[], search: string) {
  const tail = pathSegments.length ? pathSegments.join("/") : "";
  return `${backendUrl}/api/v1/${tail}${search}`;
}

async function proxy(req: NextRequest, pathSegments: string[]) {
  const target = buildTarget(pathSegments, req.nextUrl.search);
  const method = req.method;

  const headers = new Headers();
  req.headers.forEach((value, key) => {
    const lk = key.toLowerCase();
    if (lk === "host" || lk === "connection") return;
    headers.set(key, value);
  });

  const init: RequestInit = {
    method,
    headers,
    redirect: "manual",
  };
  if (method !== "GET" && method !== "HEAD") {
    init.body = await req.arrayBuffer();
  }

  const res = await fetch(target, init);
  const out = new NextResponse(res.body, {
    status: res.status,
    statusText: res.statusText,
  });
  res.headers.forEach((value, key) => {
    const lk = key.toLowerCase();
    if (lk === "transfer-encoding") return;
    out.headers.set(key, value);
  });
  return out;
}

type Ctx = { params: Promise<{ path?: string[] }> };

export async function GET(req: NextRequest, ctx: Ctx) {
  const { path } = await ctx.params;
  return proxy(req, path ?? []);
}

export async function POST(req: NextRequest, ctx: Ctx) {
  const { path } = await ctx.params;
  return proxy(req, path ?? []);
}

export async function PUT(req: NextRequest, ctx: Ctx) {
  const { path } = await ctx.params;
  return proxy(req, path ?? []);
}

export async function PATCH(req: NextRequest, ctx: Ctx) {
  const { path } = await ctx.params;
  return proxy(req, path ?? []);
}

export async function DELETE(req: NextRequest, ctx: Ctx) {
  const { path } = await ctx.params;
  return proxy(req, path ?? []);
}

export async function OPTIONS(req: NextRequest, ctx: Ctx) {
  const { path } = await ctx.params;
  return proxy(req, path ?? []);
}
