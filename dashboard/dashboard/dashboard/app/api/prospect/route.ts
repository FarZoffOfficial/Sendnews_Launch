import { NextRequest, NextResponse } from "next/server";

export async function POST(req: NextRequest) {
  const { prospectId } = await req.json();
  const workerUrl = process.env.WORKER_URL;

  if (!workerUrl) {
    return NextResponse.json({ error: "WORKER_URL not set" }, { status: 500 });
  }

  const res = await fetch(`${workerUrl}/prospect/${prospectId}`, { method: "POST" });
  const data = await res.json();

  return NextResponse.json(data, { status: res.status });
}
