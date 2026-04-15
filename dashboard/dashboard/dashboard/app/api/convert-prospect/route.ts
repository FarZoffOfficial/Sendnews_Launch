import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
);

const INDUSTRY_TOPICS: Record<string, string[]> = {
  Marketing: ["email marketing", "digital marketing", "content marketing strategy"],
  SaaS: ["SaaS business", "B2B software growth", "startup funding"],
  "Real Estate": ["real estate market", "property investment", "housing market trends"],
  Finance: ["personal finance", "investment strategy", "financial markets"],
  "E-commerce": ["ecommerce trends", "online retail", "DTC brands"],
  Healthcare: ["healthcare innovation", "digital health", "medtech"],
  Consulting: ["business consulting", "management strategy", "professional services"],
  Other: ["business growth", "entrepreneurship", "startup news"],
};

function parseField(description: string, prefix: string): string {
  for (const line of description.split("\n")) {
    if (line.toLowerCase().startsWith(prefix.toLowerCase())) {
      return line.split(":").slice(1).join(":").trim();
    }
  }
  return "";
}

function parseTopics(description: string): string[] {
  const raw = parseField(description, "Topics to cover:");
  if (!raw) return [];
  return raw.split(",").map((t) => t.trim()).filter(Boolean);
}

function buildSearchQueries(prospect: any): string[] {
  const desc = prospect.description || "";
  const industry = prospect.industry || "";
  const specialty = parseField(desc, "Specialty:");
  const location = parseField(desc, "Location:");
  const chips = parseTopics(desc);
  const context = specialty || industry;

  let queries: string[];
  if (chips.length > 0) {
    queries = chips.slice(0, 4).map((chip) => `${context} ${chip}`);
  } else {
    const base = INDUSTRY_TOPICS[industry] || INDUSTRY_TOPICS["Other"];
    queries = base.map((q) => specialty ? `${specialty} ${q}` : q);
  }
  if (location && queries.length > 0) queries[0] = `${queries[0]} ${location}`;
  return queries;
}

export async function POST(req: NextRequest) {
  const { prospectId, instantly_campaign_id, schedule_time } = await req.json();

  const { data: prospect, error: fetchError } = await supabase
    .from("prospects")
    .select("*")
    .eq("id", prospectId)
    .single();

  if (fetchError || !prospect) {
    return NextResponse.json({ error: "Prospect not found" }, { status: 404 });
  }

  const desc = prospect.description || "";
  const bookingLink = parseField(desc, "Booking link:") || parseField(desc, "Website:");
  const websiteUrl = prospect.website_url || parseField(desc, "Website:") || "";
  const topics = buildSearchQueries(prospect);

  const { data: client, error: insertError } = await supabase
    .from("clients")
    .insert({
      name: prospect.company_name,
      logo_text: prospect.company_name,
      contact_name: prospect.contact_name || "",
      industry: prospect.industry || "",
      logo_url: prospect.logo_url || "",
      brand_color: prospect.brand_color || "#1d4ed8",
      website_url: websiteUrl,
      calendly_url: bookingLink,
      instantly_campaign_id,
      rss_feeds: [],
      topics,
      schedule_time: schedule_time || "09:00",
      active: true,
    })
    .select()
    .single();

  if (insertError) {
    return NextResponse.json({ error: insertError.message }, { status: 500 });
  }

  await supabase.from("prospects").update({ status: "sent" }).eq("id", prospectId);

  return NextResponse.json({ clientId: client.id });
}
