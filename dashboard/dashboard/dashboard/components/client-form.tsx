"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";
import type { Client } from "@/lib/types";

const FIELD = "w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-sm text-gray-100 placeholder-gray-500 focus:outline-none focus:border-blue-500";
const LABEL = "block text-sm font-medium text-gray-400 mb-1";

function ArrayInput({ label, value, onChange, placeholder }: {
  label: string;
  value: string[];
  onChange: (v: string[]) => void;
  placeholder?: string;
}) {
  const [text, setText] = useState(value.join("\n"));

  return (
    <div>
      <label className={LABEL}>{label}</label>
      <textarea
        className={FIELD + " h-24 resize-none"}
        value={text}
        placeholder={placeholder}
        onChange={(e) => {
          setText(e.target.value);
          onChange(e.target.value.split("\n").map((s) => s.trim()).filter(Boolean));
        }}
      />
      <p className="text-xs text-gray-600 mt-1">One per line</p>
    </div>
  );
}

export function ClientForm({ client }: { client?: Client }) {
  const router = useRouter();
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState("");

  const [form, setForm] = useState({
    name: client?.name ?? "",
    logo_text: client?.logo_text ?? "",
    logo_url: (client as any)?.logo_url ?? "",
    brand_color: client?.brand_color ?? "#1d4ed8",
    website_url: client?.website_url ?? "",
    calendly_url: client?.calendly_url ?? "",
    instantly_campaign_id: client?.instantly_campaign_id ?? "",
    rss_feeds: client?.rss_feeds ?? [],
    topics: client?.topics ?? [],
    schedule_time: client?.schedule_time ?? "09:00",
    active: client?.active ?? true,
  });

  function set(key: string, value: unknown) {
    setForm((f) => ({ ...f, [key]: value }));
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setError("");

    try {
      if (client) {
        const { error } = await supabase.from("clients").update(form).eq("id", client.id);
        if (error) throw error;
        // Reload schedules in worker
        fetch(`${process.env.NEXT_PUBLIC_WORKER_URL}/reload-schedules`, { method: "POST" }).catch(() => {});
      } else {
        const { error } = await supabase.from("clients").insert(form);
        if (error) throw error;
      }
      router.push("/");
      router.refresh();
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : "Save failed");
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete() {
    if (!client || !confirm(`Delete ${client.name}? This cannot be undone.`)) return;
    setDeleting(true);
    await supabase.from("clients").delete().eq("id", client.id);
    router.push("/");
  }

  return (
    <form onSubmit={handleSave} className="space-y-5">
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className={LABEL}>Client Name *</label>
          <input className={FIELD} value={form.name} onChange={(e) => set("name", e.target.value)} required placeholder="Acme Corp" />
        </div>
        <div>
          <label className={LABEL}>Logo Text *</label>
          <input className={FIELD} value={form.logo_text} onChange={(e) => set("logo_text", e.target.value)} required placeholder="AcmeNews" />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className={LABEL}>Brand Color</label>
          <div className="flex gap-2 items-center">
            <input type="color" value={form.brand_color} onChange={(e) => set("brand_color", e.target.value)} className="h-9 w-12 rounded border border-gray-700 bg-gray-800 cursor-pointer" />
            <input className={FIELD} value={form.brand_color} onChange={(e) => set("brand_color", e.target.value)} placeholder="#1d4ed8" />
          </div>
        </div>
        <div>
          <label className={LABEL}>Schedule Time (24h)</label>
          <input type="time" className={FIELD} value={form.schedule_time} onChange={(e) => set("schedule_time", e.target.value)} />
        </div>
      </div>

      <div>
        <label className={LABEL}>Logo URL <span className="text-gray-600 font-normal">(optional)</span></label>
        <input className={FIELD} value={form.logo_url} onChange={(e) => set("logo_url", e.target.value)} placeholder="https://yourcompany.com/logo.png" />
      </div>

      <div>
        <label className={LABEL}>Website URL</label>
        <input className={FIELD} value={form.website_url} onChange={(e) => set("website_url", e.target.value)} placeholder="https://example.com" />
      </div>

      <div>
        <label className={LABEL}>Calendly URL</label>
        <input className={FIELD} value={form.calendly_url} onChange={(e) => set("calendly_url", e.target.value)} placeholder="https://calendly.com/you/30min" />
      </div>

      <div>
        <label className={LABEL}>Instantly Campaign ID *</label>
        <input className={FIELD} value={form.instantly_campaign_id} onChange={(e) => set("instantly_campaign_id", e.target.value)} required placeholder="eac53a41-..." />
      </div>

      <ArrayInput
        label="Topics (for Google News RSS)"
        value={form.topics}
        onChange={(v) => set("topics", v)}
        placeholder={"B2B marketing\nSaaS revenue\nemail marketing"}
      />

      <ArrayInput
        label="Custom RSS Feeds"
        value={form.rss_feeds}
        onChange={(v) => set("rss_feeds", v)}
        placeholder={"https://feeds.feedburner.com/example\nhttps://example.com/feed.xml"}
      />

      <div className="flex items-center gap-2">
        <input
          type="checkbox"
          id="active"
          checked={form.active}
          onChange={(e) => set("active", e.target.checked)}
          className="rounded border-gray-700 bg-gray-800"
        />
        <label htmlFor="active" className="text-sm text-gray-400">Active (include in scheduled runs)</label>
      </div>

      {error && <p className="text-red-400 text-sm">{error}</p>}

      <div className="flex gap-3 pt-2">
        <button
          type="submit"
          disabled={saving}
          className="bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white px-5 py-2 rounded-lg text-sm font-medium transition-colors"
        >
          {saving ? "Saving..." : client ? "Save Changes" : "Create Client"}
        </button>

        {client && (
          <button
            type="button"
            onClick={handleDelete}
            disabled={deleting}
            className="text-red-400 hover:text-red-300 text-sm px-3 py-2 transition-colors"
          >
            {deleting ? "Deleting..." : "Delete Client"}
          </button>
        )}
      </div>
    </form>
  );
}
