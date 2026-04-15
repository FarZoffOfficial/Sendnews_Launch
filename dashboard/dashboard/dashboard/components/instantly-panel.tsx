"use client";

import { useEffect, useState } from "react";

const FIELD = "w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-sm text-gray-100 placeholder-gray-500 focus:outline-none focus:border-blue-500";
const LABEL = "block text-sm font-medium text-gray-400 mb-1";

const DAYS = ["mon", "tue", "wed", "thu", "fri", "sat", "sun"] as const;
const DAY_LABELS: Record<string, string> = {
  mon: "Mon", tue: "Tue", wed: "Wed", thu: "Thu",
  fri: "Fri", sat: "Sat", sun: "Sun",
};

type Campaign = {
  id: string;
  name: string;
  status: string;
  daily_limit?: number;
  from_name?: string;
  reply_to?: string;
  send_schedule?: {
    days?: Record<string, boolean>;
    start_hour?: number;
    end_hour?: number;
    timezone?: string;
  };
  sequences?: { steps: any[] }[];
  lead_count?: number;
};

export function InstantlyPanel({ campaignId }: { campaignId: string }) {
  const [campaign, setCampaign] = useState<Campaign | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [toggling, setToggling] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [form, setForm] = useState({
    name: "",
    daily_limit: 50,
    from_name: "",
    reply_to: "",
    days: { mon: true, tue: true, wed: true, thu: true, fri: true, sat: false, sun: false },
    start_hour: 8,
    end_hour: 17,
    timezone: "America/Los_Angeles",
  });

  useEffect(() => {
    setLoading(true);
    fetch(`/api/instantly/${campaignId}`)
      .then((r) => r.json())
      .then((data: Campaign) => {
        setCampaign(data);
        setForm({
          name: data.name || "",
          daily_limit: data.daily_limit || 50,
          from_name: data.from_name || "",
          reply_to: data.reply_to || "",
          days: {
            mon: data.send_schedule?.days?.mon ?? true,
            tue: data.send_schedule?.days?.tue ?? true,
            wed: data.send_schedule?.days?.wed ?? true,
            thu: data.send_schedule?.days?.thu ?? true,
            fri: data.send_schedule?.days?.fri ?? true,
            sat: data.send_schedule?.days?.sat ?? false,
            sun: data.send_schedule?.days?.sun ?? false,
          },
          start_hour: data.send_schedule?.start_hour ?? 8,
          end_hour: data.send_schedule?.end_hour ?? 17,
          timezone: data.send_schedule?.timezone || "America/Los_Angeles",
        });
      })
      .catch(() => setError("Failed to load campaign"))
      .finally(() => setLoading(false));
  }, [campaignId]);

  function set(key: string, value: unknown) {
    setForm((f) => ({ ...f, [key]: value }));
  }

  function toggleDay(day: string) {
    setForm((f) => ({ ...f, days: { ...f.days, [day]: !(f.days as any)[day] } }));
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setError("");
    setSuccess("");

    const res = await fetch(`/api/instantly/${campaignId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: form.name,
        daily_limit: Number(form.daily_limit),
        from_name: form.from_name || undefined,
        reply_to: form.reply_to || undefined,
        send_schedule: {
          days: form.days,
          start_hour: Number(form.start_hour),
          end_hour: Number(form.end_hour),
          timezone: form.timezone,
        },
      }),
    });

    setSaving(false);
    if (res.ok) {
      setSuccess("Campaign updated.");
      setTimeout(() => setSuccess(""), 3000);
    } else {
      const data = await res.json();
      setError(JSON.stringify(data.error || "Update failed"));
    }
  }

  async function handleToggle() {
    if (!campaign) return;
    setToggling(true);
    setError("");
    const action = campaign.status === "active" ? "pause" : "activate";
    const res = await fetch(`/api/instantly/${campaignId}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action }),
    });
    setToggling(false);
    if (res.ok) {
      setCampaign((c) => c ? { ...c, status: action === "activate" ? "active" : "paused" } : c);
    } else {
      setError("Failed to update campaign status");
    }
  }

  if (loading) {
    return (
      <div className="bg-gray-900 border border-gray-800 rounded-xl p-5">
        <p className="text-sm text-gray-500 animate-pulse">Loading Instantly campaign...</p>
      </div>
    );
  }

  if (!campaign || error) {
    return (
      <div className="bg-gray-900 border border-gray-800 rounded-xl p-5">
        <p className="text-sm text-red-400">{error || "Campaign not found"}</p>
      </div>
    );
  }

  const stepCount = campaign.sequences?.[0]?.steps?.length ?? 0;
  const isActive = campaign.status === "active";

  return (
    <div className="bg-gray-900 border border-gray-800 rounded-xl p-5 space-y-5">
      <div className="flex items-center justify-between">
        <h2 className="text-sm font-semibold text-gray-300">Instantly Campaign</h2>
        <div className="flex items-center gap-3">
          <span className="text-xs text-gray-500">{stepCount} email{stepCount !== 1 ? "s" : ""} queued</span>
          {campaign.lead_count != null && (
            <span className="text-xs text-gray-500">{campaign.lead_count} leads</span>
          )}
          <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${isActive ? "bg-green-900 text-green-300" : "bg-yellow-900 text-yellow-300"}`}>
            {campaign.status}
          </span>
          <button
            onClick={handleToggle}
            disabled={toggling}
            className={`text-xs px-3 py-1.5 rounded-lg font-medium transition-colors disabled:opacity-50 ${isActive ? "bg-yellow-700 hover:bg-yellow-600 text-white" : "bg-green-700 hover:bg-green-600 text-white"}`}
          >
            {toggling ? "..." : isActive ? "Pause" : "Activate"}
          </button>
        </div>
      </div>

      <form onSubmit={handleSave} className="space-y-4">
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className={LABEL}>Campaign Name</label>
            <input className={FIELD} value={form.name} onChange={(e) => set("name", e.target.value)} />
          </div>
          <div>
            <label className={LABEL}>Daily Sending Limit</label>
            <input type="number" min={1} max={500} className={FIELD} value={form.daily_limit} onChange={(e) => set("daily_limit", e.target.value)} />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className={LABEL}>From Name</label>
            <input className={FIELD} value={form.from_name} onChange={(e) => set("from_name", e.target.value)} placeholder="Jane Doe" />
          </div>
          <div>
            <label className={LABEL}>Reply-To Email</label>
            <input type="email" className={FIELD} value={form.reply_to} onChange={(e) => set("reply_to", e.target.value)} placeholder="jane@example.com" />
          </div>
        </div>

        <div>
          <label className={LABEL}>Sending Days</label>
          <div className="flex gap-2 mt-1">
            {DAYS.map((day) => {
              const active = (form.days as any)[day];
              return (
                <button
                  key={day}
                  type="button"
                  onClick={() => toggleDay(day)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${active ? "bg-blue-600 text-white" : "bg-gray-800 text-gray-500 hover:bg-gray-700"}`}
                >
                  {DAY_LABELS[day]}
                </button>
              );
            })}
          </div>
        </div>

        <div className="grid grid-cols-3 gap-4">
          <div>
            <label className={LABEL}>Send From (hour)</label>
            <input type="number" min={0} max={23} className={FIELD} value={form.start_hour} onChange={(e) => set("start_hour", e.target.value)} />
          </div>
          <div>
            <label className={LABEL}>Send Until (hour)</label>
            <input type="number" min={0} max={23} className={FIELD} value={form.end_hour} onChange={(e) => set("end_hour", e.target.value)} />
          </div>
          <div>
            <label className={LABEL}>Timezone</label>
            <input className={FIELD} value={form.timezone} onChange={(e) => set("timezone", e.target.value)} placeholder="America/Los_Angeles" />
          </div>
        </div>

        {error && <p className="text-red-400 text-sm">{error}</p>}
        {success && <p className="text-green-400 text-sm">{success}</p>}

        <button
          type="submit"
          disabled={saving}
          className="bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white px-5 py-2 rounded-lg text-sm font-medium"
        >
          {saving ? "Saving..." : "Save Campaign Settings"}
        </button>
      </form>

      <div className="pt-2 border-t border-gray-800">
        <p className="text-xs text-gray-600">
          Campaign ID: <span className="font-mono text-gray-500">{campaignId}</span>
        </p>
      </div>
    </div>
  );
}
