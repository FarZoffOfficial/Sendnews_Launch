import { NextRequest, NextResponse } from "next/server";
import { supabase } from "@/lib/supabase";

const RESEND_KEY = process.env.RESEND_API_KEY!;
const SITE_URL = process.env.SITE_URL || "https://sendnews.ai";

export async function POST(req: NextRequest) {
  const { prospectId } = await req.json();
  if (!prospectId) return NextResponse.json({ error: "Missing prospectId" }, { status: 400 });

  const { data: prospect } = await supabase
    .from("prospects")
    .select("*")
    .eq("id", prospectId)
    .single();

  if (!prospect) return NextResponse.json({ error: "Prospect not found" }, { status: 404 });
  if (!prospect.html_preview) return NextResponse.json({ error: "No newsletter generated yet" }, { status: 400 });

  const pricingLink = `${SITE_URL}/pricing?id=${prospect.id}`;
  const banner = `
    <div style="background:#1a1a2e;padding:14px;text-align:center;font-family:Arial,sans-serif;">
      <p style="margin:0 0 8px;color:rgba(255,255,255,0.7);font-size:13px;">This is your personalized Sendnews newsletter sample.</p>
      <a href="${pricingLink}" style="display:inline-block;background:#2563eb;color:#ffffff;font-weight:700;font-size:13px;padding:10px 28px;border-radius:6px;text-decoration:none;">
        See Your Pricing Options →
      </a>
    </div>
  `;

  const emailRes = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      "Authorization": `Bearer ${RESEND_KEY}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      from: "Sendnews <newsletter@hello.sendnews.ai>",
      to: [prospect.contact_email],
      subject: (prospect.subject_line || "Your branded newsletter is ready").replace(/\s+/g, " ").trim(),
      html: banner + prospect.html_preview,
    }),
  });

  if (!emailRes.ok) {
    const err = await emailRes.text();
    console.error("[send-newsletter] Resend error:", emailRes.status, err);
    return NextResponse.json({ error: err }, { status: 500 });
  }

  await supabase.from("prospects").update({ status: "sent" }).eq("id", prospect.id);

  return NextResponse.json({ success: true });
}
