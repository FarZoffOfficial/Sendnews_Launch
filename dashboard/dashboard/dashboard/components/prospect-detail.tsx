"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";

const INDUSTRIES = ["Marketing", "SaaS", "Real Estate", "Finance", "E-commerce", "Healthcare", "Consulting", "Other"];
const FIELD = "w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-sm text-gray-100 placeholder-gray-500 focus:outline-none focus:border-blue-500";
const LABEL = "block text-sm font-medium text-gray-400 mb-1";

const STATUS_STYLES: Record<string, string> = {
  pending: "bg-gray-800 text-gray-400",
  generating: "bg-yellow-900 text-yellow-300",
  ready: "bg-blue-900 text-blue-300",
  sent: "bg-green-900 text-green-300",
};

export function ProspectDetail({ prospect }: { prospect: any }) {
  const router = useRouter();
  const [saving, setSaving] = useState(false);
  const [generating, setGenerating] = useState(false);
  const [sending, setSending] = useState(false);
  const [preview, setPreview] = useState(false);
  const [error, setError] = useState("");
  const [showConvert, setShowConvert] = useState(false);
  const [converting, setConverting] = useState(false);
  const [convertForm, setConvertForm] = useState({
    instantly_campaign_id: "",
    schedule_time: "09:00",
  });

  const [form, setForm] = useState({
    company_name: prospect.company_name ?? "",
    industry: prospect.industry ?? "",
    contact_email: prospect.contact_email ?? "",
    website_url: prospect.website_url ?? "",
    logo_url: prospect.logo_url ?? "",
    brand_color: prospect.brand_color ?? "#1d4ed8",
    description: prospect.description ?? "",
  });

  function set(key: string, value: string) {
    setForm((f) => ({ ...f, [key]: value }));
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setError("");
    const { error } = await supabase.from("prospects").update(form).eq("id", prospect.id);
    if (error) setError(error.message);
    else router.refresh();
    setSaving(false);
  }

  async function handleGenerate() {
    setGenerating(true);
    await fetch("/api/prospect", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ prospectId: prospect.id }),
    });
    setGenerating(false);
    router.refresh();
  }

  async function handleMarkSent() {
    await supabase.from("prospects").update({ status: "sent" }).eq("id", prospect.id);
    router.refresh();
  }

  async function handleSendEmail() {
    setSending(true);
    setError("");
    const res = await fetch("/api/send-newsletter", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ prospectId: prospect.id }),
    });
    const data = await res.json();
    setSending(false);
    if (!res.ok) setError(data.error || "Failed to send email");
    else router.refresh();
  }

  async function handleConvert(e: React.FormEvent) {
    e.preventDefault();
    setConverting(true);
    const res = await fetch("/api/convert-prospect", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ prospectId: prospect.id, ...convertForm }),
    });
    const data = await res.json();
    setConverting(false);
    if (data.clientId) {
      router.push(`/clients/${data.clientId}`);
    } else {
      setError(data.error || "Conversion failed");
      setShowConvert(false);
    }
  }

  return (
    <div className="space-y-6">
      {/* Status + Actions */}
      <div className="bg-gray-900 border border-gray-800 rounded-xl p-4 flex items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <span className="text-sm text-gray-400">Status:</span>
          <span className={`text-xs px-2 py-1 rounded-full font-medium ${STATUS_STYLES[prospect.status]}`}>
            {prospect.status}
          </span>
          {prospect.subject_line && (
            <span className="text-xs text-gray-500 truncate max-w-xs">"{prospect.subject_line}"</span>
          )}
        </div>
        <div className="flex items-center gap-2 shrink-0">
          {prospect.html_preview && (
            <button
              onClick={() => setPreview(true)}
              className="text-xs text-blue-400 hover:text-blue-300 font-medium"
            >
              Preview
            </button>
          )}
          {prospect.status === "ready" && (
            <>
              {prospect.html_preview && (
                <button
                  onClick={() => navigator.clipboard.writeText(prospect.html_preview)}
                  className="text-xs bg-gray-800 hover:bg-gray-700 text-gray-300 px-3 py-1.5 rounded-lg font-medium"
                >
                  Copy HTML
                </button>
              )}
              <button
                onClick={handleSendEmail}
                disabled={sending}
                className="text-xs bg-blue-700 hover:bg-blue-600 disabled:opacity-50 text-white px-3 py-1.5 rounded-lg font-medium"
              >
                {sending ? "Sending..." : "Send Newsletter Email"}
              </button>
              <button
                onClick={handleMarkSent}
                className="text-xs bg-green-700 hover:bg-green-600 text-white px-3 py-1.5 rounded-lg font-medium"
              >
                Mark Sent
              </button>
            </>
          )}
          <button
            onClick={handleGenerate}
            disabled={generating || prospect.status === "generating"}
            className="text-xs bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white px-3 py-1.5 rounded-lg font-medium"
          >
            {generating || prospect.status === "generating" ? "Generating..." : prospect.status === "ready" ? "Regenerate" : "Generate Sample"}
          </button>
          <button
            onClick={() => setShowConvert(true)}
            className="text-xs bg-green-600 hover:bg-green-700 text-white px-3 py-1.5 rounded-lg font-medium"
          >
            Convert to Client →
          </button>
        </div>
      </div>

      {/* Edit Form */}
      <form onSubmit={handleSave} className="bg-gray-900 border border-gray-800 rounded-xl p-5 space-y-4">
        <h2 className="text-sm font-semibold text-gray-300 mb-2">Intake Form Responses</h2>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className={LABEL}>Company Name *</label>
            <input className={FIELD} value={form.company_name} onChange={(e) => set("company_name", e.target.value)} required />
          </div>
          <div>
            <label className={LABEL}>Industry *</label>
            <select className={FIELD} value={form.industry} onChange={(e) => set("industry", e.target.value)} required>
              {INDUSTRIES.map((i) => <option key={i} value={i}>{i}</option>)}
            </select>
          </div>
        </div>

        <div>
          <label className={LABEL}>Contact Email *</label>
          <input type="email" className={FIELD} value={form.contact_email} onChange={(e) => set("contact_email", e.target.value)} required />
        </div>

        <div>
          <label className={LABEL}>Website URL</label>
          <input className={FIELD} value={form.website_url} onChange={(e) => set("website_url", e.target.value)} placeholder="https://example.com" />
        </div>

        <div>
          <label className={LABEL}>Logo URL</label>
          <input className={FIELD} value={form.logo_url} onChange={(e) => set("logo_url", e.target.value)} placeholder="https://example.com/logo.png" />
        </div>

        <div>
          <label className={LABEL}>Brand Color</label>
          <div className="flex gap-2 items-center">
            <input type="color" value={form.brand_color} onChange={(e) => set("brand_color", e.target.value)} className="h-9 w-12 rounded border border-gray-700 bg-gray-800 cursor-pointer" />
            <input className={FIELD} value={form.brand_color} onChange={(e) => set("brand_color", e.target.value)} />
          </div>
        </div>

        <div>
          <label className={LABEL}>About the Business</label>
          <textarea className={FIELD + " h-20 resize-none"} value={form.description} onChange={(e) => set("description", e.target.value)} placeholder="2-3 sentences about what they do..." />
        </div>

        {error && <p className="text-red-400 text-sm">{error}</p>}

        <button
          type="submit"
          disabled={saving}
          className="bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white px-5 py-2 rounded-lg text-sm font-medium"
        >
          {saving ? "Saving..." : "Save Changes"}
        </button>
      </form>

      {/* Convert to Client Modal */}
      {showConvert && (
        <div className="fixed inset-0 bg-black/80 z-50 flex items-center justify-center p-4" onClick={() => setShowConvert(false)}>
          <div className="bg-gray-900 border border-gray-700 rounded-xl w-full max-w-md p-6" onClick={(e) => e.stopPropagation()}>
            <h2 className="text-lg font-bold mb-1">Convert to Client</h2>
            <p className="text-sm text-gray-400 mb-5">
              This will create a new client for <strong className="text-white">{prospect.company_name}</strong> with their branding and industry topics pre-filled.
            </p>
            <form onSubmit={handleConvert} className="space-y-4">
              <div>
                <label className={LABEL}>Instantly Campaign ID *</label>
                <input
                  className={FIELD}
                  value={convertForm.instantly_campaign_id}
                  onChange={(e) => setConvertForm(f => ({ ...f, instantly_campaign_id: e.target.value }))}
                  required
                  placeholder="eac53a41-..."
                />
              </div>
              <div>
                <label className={LABEL}>Daily Send Time</label>
                <input
                  type="time"
                  className={FIELD}
                  value={convertForm.schedule_time}
                  onChange={(e) => setConvertForm(f => ({ ...f, schedule_time: e.target.value }))}
                />
              </div>
              <div className="flex gap-3 pt-2">
                <button
                  type="submit"
                  disabled={converting}
                  className="bg-green-600 hover:bg-green-700 disabled:opacity-50 text-white px-5 py-2 rounded-lg text-sm font-medium"
                >
                  {converting ? "Converting..." : "Create Client"}
                </button>
                <button type="button" onClick={() => setShowConvert(false)} className="text-gray-400 hover:text-gray-200 text-sm px-3 py-2">
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Preview Modal */}
      {preview && prospect.html_preview && (
        <div
          className="fixed inset-0 bg-black/80 z-50 flex items-center justify-center p-4"
          onClick={() => setPreview(false)}
        >
          <div
            className="bg-white rounded-xl w-full max-w-2xl max-h-[90vh] overflow-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="p-3 border-b flex justify-between items-center bg-gray-50">
              <span className="text-sm font-medium text-gray-700">{prospect.company_name} — {prospect.subject_line}</span>
              <div className="flex gap-3 items-center">
                <button
                  onClick={() => navigator.clipboard.writeText(prospect.html_preview)}
                  className="text-xs text-blue-600 hover:text-blue-800 font-medium"
                >
                  Copy HTML
                </button>
                <button onClick={() => setPreview(false)} className="text-gray-500 hover:text-gray-700 text-xl leading-none">&times;</button>
              </div>
            </div>
            <iframe srcDoc={prospect.html_preview} className="w-full h-[80vh] border-0" title="Email preview" />
          </div>
        </div>
      )}
    </div>
  );
}
