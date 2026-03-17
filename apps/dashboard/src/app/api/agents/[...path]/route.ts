import { NextRequest, NextResponse } from "next/server";

const AGENTS_URL = process.env.AGENTS_URL ?? "http://localhost:8000";

export async function GET(request: NextRequest, { params }: { params: Promise<{ path: string[] }> }) {
  const { path } = await params;
  const target = `${AGENTS_URL}/${path.join("/")}${request.nextUrl.search}`;
  const res = await fetch(target, { headers: { "Content-Type": "application/json" } });
  const data = await res.text();
  return new NextResponse(data, {
    status: res.status,
    headers: { "Content-Type": res.headers.get("Content-Type") ?? "application/json" },
  });
}

export async function POST(request: NextRequest, { params }: { params: Promise<{ path: string[] }> }) {
  const { path } = await params;
  const target = `${AGENTS_URL}/${path.join("/")}${request.nextUrl.search}`;
  const contentType = request.headers.get("Content-Type") ?? "";

  let body: BodyInit | null;
  let headers: Record<string, string> = {};

  if (contentType.includes("multipart/form-data")) {
    body = await request.arrayBuffer();
    headers["Content-Type"] = contentType;
  } else {
    body = await request.text();
    headers["Content-Type"] = "application/json";
  }

  const res = await fetch(target, { method: "POST", body, headers });

  if (res.headers.get("Content-Type")?.includes("text/event-stream")) {
    return new NextResponse(res.body, {
      status: res.status,
      headers: {
        "Content-Type": "text/event-stream",
        "Cache-Control": "no-cache",
        Connection: "keep-alive",
      },
    });
  }

  const data = await res.text();
  return new NextResponse(data, {
    status: res.status,
    headers: { "Content-Type": res.headers.get("Content-Type") ?? "application/json" },
  });
}

export async function PATCH(request: NextRequest, { params }: { params: Promise<{ path: string[] }> }) {
  const { path } = await params;
  const target = `${AGENTS_URL}/${path.join("/")}${request.nextUrl.search}`;
  const body = await request.text();
  const res = await fetch(target, {
    method: "PATCH",
    body,
    headers: { "Content-Type": "application/json" },
  });
  const data = await res.text();
  return new NextResponse(data, {
    status: res.status,
    headers: { "Content-Type": res.headers.get("Content-Type") ?? "application/json" },
  });
}
