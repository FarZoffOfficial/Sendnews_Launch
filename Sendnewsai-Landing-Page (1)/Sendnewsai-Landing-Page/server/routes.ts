import type { Express } from "express";
import type { Server } from "http";
import { api } from "@shared/routes";
import { z } from "zod";

const SUPABASE_URL = process.env.SUPABASE_URL;
const SUPABASE_KEY = process.env.SUPABASE_ANON_KEY;
const RESEND_KEY = process.env.RESEND_API_KEY;
const SITE_URL = process.env.SITE_URL || "https://sendnews.ai";
const DASHBOARD_URL = process.env.DASHBOARD_URL || "https://dashboard.sendnews.ai";

if (!SUPABASE_URL || !SUPABASE_KEY) {
  throw new Error("SUPABASE_URL and SUPABASE_ANON_KEY are required");
}

/* ── Email helpers ────────────────────────────────────────── */

async function sendEmail(to: string, subject: string, html: string) {
  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      "Authorization": `Bearer ${RESEND_KEY}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      from: "Sendnews <newsletter@hello.sendnews.ai>",
      to: [to],
      subject,
      html,
    }),
  });
  if (!res.ok) {
    const err = await res.text();
    throw new Error(`Resend error ${res.status}: ${err}`);
  }
}

function verifyAssetsEmail(name: string, prospectId: string): string {
  const step2Link = `${SITE_URL}/intake/step-2?id=${prospectId}`;
  return `
    <!DOCTYPE html>
    <html>
    <body style="margin:0;padding:0;background:#f9fafb;font-family:Arial,sans-serif;">
      <div style="max-width:560px;margin:40px auto;background:#ffffff;border-radius:12px;overflow:hidden;border:1px solid #e5e7eb;">
        <div style="background:#1a1a2e;padding:28px 32px;">
          <div style="color:#3b82f6;font-size:20px;font-weight:800;letter-spacing:-0.5px;">Sendnews<span style="color:#ffffff;">.ai</span></div>
        </div>
        <div style="padding:36px 32px;">
          <h1 style="margin:0 0 12px;font-size:24px;font-weight:800;color:#1a1a2e;">You're one step away. 🎉</h1>
          <p style="margin:0 0 20px;font-size:15px;color:#4b5563;line-height:1.7;">
            Hey ${name}, we received your info and we're ready to build your branded newsletter.
            Before we generate it, we need a few more details about your business so we can
            make it feel completely like <strong>you</strong>.
          </p>
          <p style="margin:0 0 28px;font-size:15px;color:#4b5563;line-height:1.7;">
            It takes about 3 minutes. Click below to complete your profile.
          </p>
          <div style="text-align:center;margin-bottom:28px;">
            <a href="${step2Link}" style="display:inline-block;background:#2563eb;color:#ffffff;font-weight:700;font-size:15px;padding:16px 36px;border-radius:8px;text-decoration:none;">
              Verify Your Newsletter Assets →
            </a>
          </div>
          <p style="margin:0;font-size:13px;color:#9ca3af;text-align:center;">
            Or copy this link: <a href="${step2Link}" style="color:#2563eb;">${step2Link}</a>
          </p>
        </div>
        <div style="padding:16px 32px;background:#f9fafb;border-top:1px solid #e5e7eb;text-align:center;">
          <p style="margin:0;font-size:12px;color:#9ca3af;">Sendnews.ai · Irvine, CA</p>
        </div>
      </div>
    </body>
    </html>
  `;
}

function newsletterEmail(prospectId: string, newsletterHtml: string): string {
  const pricingLink = `${SITE_URL}/pricing?id=${prospectId}`;
  const banner = `
    <div style="background:#1a1a2e;padding:14px;text-align:center;font-family:Arial,sans-serif;">
      <p style="margin:0 0 8px;color:rgba(255,255,255,0.7);font-size:13px;">This is your personalized Sendnews newsletter sample.</p>
      <a href="${pricingLink}" style="display:inline-block;background:#2563eb;color:#ffffff;font-weight:700;font-size:13px;padding:10px 28px;border-radius:6px;text-decoration:none;">
        See Your Pricing Options →
      </a>
    </div>
  `;
  return banner + newsletterHtml;
}

/* ── Supabase helpers ─────────────────────────────────────── */

async function supabaseInsert(table: string, data: object) {
  return fetch(`${SUPABASE_URL}/rest/v1/${table}`, {
    method: "POST",
    headers: {
      "apikey": SUPABASE_KEY!,
      "Authorization": `Bearer ${SUPABASE_KEY}`,
      "Content-Type": "application/json",
      "Prefer": "return=representation",
    },
    body: JSON.stringify(data),
  });
}

async function supabaseUpdate(table: string, id: string, data: object) {
  return fetch(`${SUPABASE_URL}/rest/v1/${table}?id=eq.${id}`, {
    method: "PATCH",
    headers: {
      "apikey": SUPABASE_KEY!,
      "Authorization": `Bearer ${SUPABASE_KEY}`,
      "Content-Type": "application/json",
      "Prefer": "return=representation",
    },
    body: JSON.stringify(data),
  });
}

async function supabaseFetch(table: string, id: string) {
  const res = await fetch(`${SUPABASE_URL}/rest/v1/${table}?id=eq.${id}&select=*`, {
    headers: {
      "apikey": SUPABASE_KEY!,
      "Authorization": `Bearer ${SUPABASE_KEY}`,
    },
  });
  const rows = await res.json();
  return rows?.[0] || null;
}

/* ── Routes ───────────────────────────────────────────────── */

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {

  // Demo Requests (Step 1 intake form) — writes directly to Supabase
  app.post(api.demoRequests.create.path, async (req, res) => {
    try {
      const input = api.demoRequests.create.input.parse(req.body);

      const description = [
        input.targetAudience ? `Target Audience: ${input.targetAudience}` : null,
        input.location ? `Location: ${input.location}` : null,
      ].filter(Boolean).join("\n") || null;

      const sbRes = await supabaseInsert("prospects", {
        company_name: input.businessName || input.name,
        contact_name: input.name,
        industry: input.industry,
        contact_email: input.email,
        description: description,
        status: "pending",
      });

      if (!sbRes.ok) {
        const errBody = await sbRes.text();
        console.error("[intake] Supabase insert failed:", sbRes.status, errBody);
        return res.status(500).json({ message: "Failed to save demo request" });
      }

      const rows = await sbRes.json();
      const prospect = rows?.[0];

      // Send verification email
      if (prospect?.id && RESEND_KEY) {
        sendEmail(
          input.email,
          "Verify your newsletter assets",
          verifyAssetsEmail(input.name, prospect.id)
        )
          .then(() => console.log("[intake] Verify email sent to:", input.email))
          .catch((e) => console.error("[intake] Email send error:", e));
      } else if (!RESEND_KEY) {
        console.warn("[intake] RESEND_API_KEY missing — skipping email");
      }

      res.status(201).json(prospect);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({ message: err.errors[0].message, field: err.errors[0].path.join('.') });
      }
      console.error("[intake] Unexpected error:", err);
      res.status(500).json({ message: "Internal server error" });
    }
  });

  // GET prospect by ID (for personalized pricing page)
  app.get("/api/prospect/:id", async (req, res) => {
    try {
      const prospect = await supabaseFetch("prospects", req.params.id);
      if (!prospect) return res.status(404).json({ message: "Not found" });
      res.json(prospect);
    } catch {
      res.status(500).json({ message: "Internal server error" });
    }
  });

  // POST Step 2 intake form submission
  app.post("/api/intake/step-2", async (req, res) => {
    try {
      const { id, websiteUrl, bookingLink, specialty, location, topics, audience, logoUrl } = req.body;
      if (!id) return res.status(400).json({ message: "Missing prospect ID" });

      const existing = await supabaseFetch("prospects", id);
      const existingDesc = existing?.description || "";

      const step2Parts = [
        existingDesc,
        specialty   ? `Specialty: ${specialty}` : null,
        location    ? `Location: ${location}` : null,
        audience    ? `Audience: ${audience}` : null,
        topics      ? `Topics to cover: ${topics}` : null,
        bookingLink ? `Booking link: ${bookingLink}` : null,
        websiteUrl  ? `Website: ${websiteUrl}` : null,
      ].filter(Boolean).join("\n");

      await supabaseUpdate("prospects", id, {
        description: step2Parts || null,
        website_url: websiteUrl || null,
        calendly_url: bookingLink || null,
        logo_url: logoUrl || null,
        status: "queued",
      });

      // Immediately trigger newsletter generation in the dashboard
      const workerUrl = process.env.WORKER_URL;
      if (workerUrl) {
        fetch(`${workerUrl}/api/prospect`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ prospectId: id }),
        }).catch((e) => console.error("[intake] Worker trigger failed:", e));
      } else {
        console.warn("[intake] WORKER_URL not set — prospect will not auto-generate");
      }

      res.json({ success: true });
    } catch {
      res.status(500).json({ message: "Internal server error" });
    }
  });

  // POST logo upload — converts base64 to Supabase Storage
  app.post("/api/upload-logo", async (req, res) => {
    try {
      const { id, base64, mimeType, ext } = req.body;
      if (!id || !base64) return res.status(400).json({ message: "Missing fields" });

      const buffer = Buffer.from(base64, "base64");
      const path = `logos/${id}.${ext || "png"}`;
      const uploadRes = await fetch(`${SUPABASE_URL}/storage/v1/object/assets/${path}`, {
        method: "POST",
        headers: {
          "apikey": SUPABASE_KEY!,
          "Authorization": `Bearer ${SUPABASE_KEY}`,
          "Content-Type": mimeType || "image/png",
          "x-upsert": "true",
        },
        body: buffer,
      });

      if (!uploadRes.ok) {
        const err = await uploadRes.text();
        return res.status(500).json({ message: `Upload failed: ${err}` });
      }

      const publicUrl = `${SUPABASE_URL}/storage/v1/object/public/assets/${path}`;
      res.json({ url: publicUrl });
    } catch {
      res.status(500).json({ message: "Internal server error" });
    }
  });

  // POST send newsletter email to prospect
  app.post("/api/send-newsletter/:id", async (req, res) => {
    try {
      const prospect = await supabaseFetch("prospects", req.params.id);
      if (!prospect) return res.status(404).json({ message: "Prospect not found" });
      if (!prospect.html_preview) return res.status(400).json({ message: "No newsletter generated yet" });

      await sendEmail(
        prospect.contact_email,
        prospect.subject_line || "Your branded newsletter is ready",
        newsletterEmail(prospect.id, prospect.html_preview)
      );

      await supabaseUpdate("prospects", prospect.id, { status: "sent" });

      res.json({ success: true });
    } catch {
      res.status(500).json({ message: "Internal server error" });
    }
  });

  return httpServer;
}
