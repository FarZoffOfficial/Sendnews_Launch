import { NextRequest, NextResponse } from "next/server";

const BASE = "https://api.instantly.ai/api/v2";

function headers() {
  return {
    "Authorization": `Bearer ${process.env.INSTANTLY_API_KEY}`,
    "Content-Type": "application/json",
  };
}

export async function GET(_req: NextRequest, { params }: { params: Promise<{ campaignId: string }> }) {
  const { campaignId } = await params;
  const res = await fetch(`${BASE}/campaigns/${campaignId}`, { headers: headers() });
  const data = await res.json();
  if (!res.ok) return NextResponse.json({ error: data }, { status: res.status });
  return NextResponse.json(data);
}

export async function PATCH(req: NextRequest, { params }: { params: Promise<{ campaignId: string }> }) {
  const { campaignId } = await params;
  const body = await req.json();
  const res = await fetch(`${BASE}/campaigns/${campaignId}`, {
    method: "PATCH",
    headers: headers(),
    body: JSON.stringify(body),
  });
  const data = await res.json();
  if (!res.ok) return NextResponse.json({ error: data }, { status: res.status });
  return NextResponse.json(data);
}

export async function POST(req: NextRequest, { params }: { params: Promise<{ campaignId: string }> }) {
  const { campaignId } = await params;
  const { action } = await req.json();
  if (!["activate", "pause"].includes(action)) {
    return NextResponse.json({ error: "Invalid action" }, { status: 400 });
  }
  const res = await fetch(`${BASE}/campaigns/${campaignId}/${action}`, {
    method: "POST",
    headers: headers(),
  });
  const data = await res.json();
  if (!res.ok) return NextResponse.json({ error: data }, { status: res.status });
  return NextResponse.json(data);
}
