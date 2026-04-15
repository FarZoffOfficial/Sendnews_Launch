"use client";

import { useState, useRef, useEffect } from "react";
import { supabase } from "@/lib/supabase";

const INDUSTRIES = [
  "Accounting & Tax",
  "Architecture & Design",
  "Consulting",
  "E-commerce",
  "Education",
  "Finance & Investing",
  "Healthcare",
  "HR & Recruiting",
  "Insurance",
  "Legal",
  "Marketing & Advertising",
  "Media & Publishing",
  "Mortgage & Lending",
  "Real Estate",
  "SaaS & Tech",
  "Wealth Management",
  "Other",
];

const TOPIC_CHIPS = [
  "Industry News",
  "Market Trends",
  "Leadership",
  "Technology",
  "Sales & Growth",
  "Client Success",
  "Regulations & Compliance",
  "Investment & Finance",
  "AI & Automation",
  "Hiring & Teams",
  "Product Launches",
  "Case Studies",
  "Tips & Tactics",
];

const FIELD =
  "w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2.5 text-sm text-gray-100 placeholder-gray-500 focus:outline-none focus:border-blue-500 transition-colors";
const LABEL = "block text-sm font-medium text-gray-300 mb-1.5";

export default function IntakePage() {
  const [prospectId, setProspectId] = useState<string | null>(null);
  const [step, setStep] = useState(1);
  const [form, setForm] = useState({
    contact_name: "",
    company_name: "",
    contact_email: "",
    industry: "",
    industry_other: "",
    website_url: "",
    audience: "",
    topics: [] as string[],
  });
  const [logoFile, setLogoFile] = useState<File | null>(null);
  const [logoPreview, setLogoPreview] = useState("");
  const [status, setStatus] = useState<"idle" | "submitting" | "done" | "error">("idle");

  useEffect(() => {
    const id = new URLSearchParams(window.location.search).get("id");
    if (id) {
      setProspectId(id);
      setStep(2);
    }
  }, []);
  const [errorMsg, setErrorMsg] = useState("");
  const fileInputRef = useRef<HTMLInputElement>(null);

  function set(key: string, value: string) {
    setForm((f) => ({ ...f, [key]: value }));
  }

  function toggleTopic(topic: string) {
    setForm((f) => ({
      ...f,
      topics: f.topics.includes(topic)
        ? f.topics.filter((t) => t !== topic)
        : [...f.topics, topic],
    }));
  }

  function handleLogoChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setLogoFile(file);
    setLogoPreview(URL.createObjectURL(file));
  }

  function canAdvance() {
    if (step === 1)
      return (
        form.contact_name.trim() &&
        form.company_name.trim() &&
        form.contact_email.trim()
      );
    if (step === 2)
      return (
        form.industry !== "" &&
        (form.industry !== "Other" || form.industry_other.trim())
      );
    return true;
  }

  async function handleSubmit() {
    setStatus("submitting");
    setErrorMsg("");

    try {
      const industry =
        form.industry === "Other" ? form.industry_other.trim() : form.industry;

      const descParts: string[] = [];
      if (form.audience.trim()) descParts.push(form.audience.trim());
      if (form.topics.length)
        descParts.push(`Topics to cover: ${form.topics.join(", ")}`);
      if (form.website_url.trim())
        descParts.push(`Website: ${form.website_url.trim()}`);

      let recordId = prospectId;

      if (prospectId) {
        // Update mode — came from homepage form via email link
        const { error } = await supabase
          .from("prospects")
          .update({
            website_url: form.website_url.trim() || null,
            description: descParts.join("\n") || null,
            status: "queued",
          })
          .eq("id", prospectId);
        if (error) throw error;
      } else {
        // Insert mode — direct signup
        const { data, error } = await supabase
          .from("prospects")
          .insert({
            contact_name: form.contact_name.trim(),
            company_name: form.company_name.trim(),
            contact_email: form.contact_email.trim(),
            industry,
            website_url: form.website_url.trim() || null,
            description: descParts.join("\n") || null,
            brand_color: "#1d4ed8",
            status: "queued",
          })
          .select("id")
          .single();
        if (error) throw error;
        recordId = data.id;
      }

      if (logoFile && recordId) {
        const ext = logoFile.name.split(".").pop() || "png";
        const path = `logos/${recordId}.${ext}`;
        const { error: uploadError } = await supabase.storage
          .from("assets")
          .upload(path, logoFile, { contentType: logoFile.type, upsert: true });

        if (!uploadError) {
          const { data: urlData } = supabase.storage
            .from("assets")
            .getPublicUrl(path);
          await supabase
            .from("prospects")
            .update({ logo_url: urlData.publicUrl })
            .eq("id", recordId);
        }
      }

      setStatus("done");
    } catch (e: unknown) {
      const msg = e instanceof Error ? e.message : "Something went wrong. Please try again.";
      setErrorMsg(msg);
      setStatus("error");
    }
  }

  if (!prospectId && typeof window !== "undefined" && !new URLSearchParams(window.location.search).get("id")) {
    return (
      <div className="min-h-screen bg-gray-950 flex items-center justify-center px-4">
        <div className="text-center max-w-sm">
          <div className="w-14 h-14 rounded-full bg-gray-800 flex items-center justify-center mx-auto mb-6">
            <svg className="w-6 h-6 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
            </svg>
          </div>
          <h1 className="text-xl font-bold text-white mb-2">Check your email</h1>
          <p className="text-gray-400 text-sm leading-relaxed mb-6">
            Please use the link we sent you to complete your newsletter setup.
          </p>
          <a
            href="https://sendnews.ai"
            className="inline-block px-6 py-2.5 rounded-lg text-sm font-semibold bg-blue-600 hover:bg-blue-700 text-white transition-colors"
          >
            Back to Sendnews.ai
          </a>
        </div>
      </div>
    );
  }

  if (status === "done") {
    return (
      <div className="min-h-screen bg-gray-950 flex items-center justify-center px-4">
        <div className="text-center max-w-md">
          <div className="w-16 h-16 rounded-full bg-green-500/10 border border-green-500/20 flex items-center justify-center mx-auto mb-6">
            <svg
              className="w-8 h-8 text-green-400"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth={2}
            >
              <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
            </svg>
          </div>
          <h1 className="text-2xl font-bold text-white mb-3">
            You&apos;re all set, {form.contact_name.split(" ")[0]}.
          </h1>
          <p className="text-gray-400 leading-relaxed">
            We&apos;re building a custom newsletter for{" "}
            <strong className="text-white">{form.company_name}</strong> right now.
            We&apos;ll send it to{" "}
            <strong className="text-white">{form.contact_email}</strong> within a
            few minutes.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-950 flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-md">

        {/* Header */}
        <div className="text-center mb-8">
          <p className="text-blue-400 text-xs font-bold uppercase tracking-widest mb-3">
            Free Sample
          </p>
          <h1 className="text-3xl font-bold text-white mb-2">
            See your newsletter in minutes
          </h1>
          <p className="text-gray-500 text-sm">
            No credit card. No commitment. Just your newsletter, built live.
          </p>
        </div>

        {/* Progress bar */}
        <div className="flex gap-2 mb-8">
          {(prospectId ? [2, 3] : [1, 2, 3]).map((s) => (
            <div
              key={s}
              className="flex-1 h-1 rounded-full transition-all duration-500"
              style={{ backgroundColor: s <= step ? "#3b82f6" : "#1f2937" }}
            />
          ))}
        </div>

        {/* Card */}
        <div className="bg-gray-900 border border-gray-800 rounded-2xl p-6">

          {/* Step 1 — About you (direct signups only) */}
          {step === 1 && !prospectId && (
            <div className="space-y-4">
              <p className="text-xs font-bold text-gray-500 uppercase tracking-widest mb-4">
                Step 1 of 3 — About you
              </p>
              <div>
                <label className={LABEL}>Your name</label>
                <input
                  className={FIELD}
                  value={form.contact_name}
                  onChange={(e) => set("contact_name", e.target.value)}
                  placeholder="Jane Smith"
                  autoFocus
                />
              </div>
              <div>
                <label className={LABEL}>Company name</label>
                <input
                  className={FIELD}
                  value={form.company_name}
                  onChange={(e) => set("company_name", e.target.value)}
                  placeholder="Acme Consulting"
                />
              </div>
              <div>
                <label className={LABEL}>Work email</label>
                <input
                  type="email"
                  className={FIELD}
                  value={form.contact_email}
                  onChange={(e) => set("contact_email", e.target.value)}
                  placeholder="jane@acmeconsulting.com"
                />
              </div>
            </div>
          )}

          {/* Step 2 — Your brand */}
          {step === 2 && (
            <div className="space-y-4">
              <p className="text-xs font-bold text-gray-500 uppercase tracking-widest mb-4">
                {prospectId ? "Step 1 of 2 — Your brand" : "Step 2 of 3 — Your brand"}
              </p>
              <div>
                <label className={LABEL}>Industry</label>
                <select
                  className={FIELD}
                  value={form.industry}
                  onChange={(e) => set("industry", e.target.value)}
                >
                  <option value="">Select your industry</option>
                  {INDUSTRIES.map((i) => (
                    <option key={i} value={i}>
                      {i}
                    </option>
                  ))}
                </select>
              </div>
              {form.industry === "Other" && (
                <div>
                  <label className={LABEL}>Describe your industry</label>
                  <input
                    className={FIELD}
                    value={form.industry_other}
                    onChange={(e) => set("industry_other", e.target.value)}
                    placeholder="e.g. Sustainable Agriculture"
                    autoFocus
                  />
                </div>
              )}
              <div>
                <label className={LABEL}>
                  Website{" "}
                  <span className="text-gray-600 font-normal">(optional)</span>
                </label>
                <input
                  className={FIELD}
                  value={form.website_url}
                  onChange={(e) => set("website_url", e.target.value)}
                  placeholder="https://yourcompany.com"
                />
              </div>
              <div>
                <label className={LABEL}>
                  Logo{" "}
                  <span className="text-gray-600 font-normal">(optional)</span>
                </label>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/png,image/jpeg,image/webp,image/svg+xml"
                  onChange={handleLogoChange}
                  className="hidden"
                />
                {logoPreview ? (
                  <div className="flex items-center gap-3">
                    <img
                      src={logoPreview}
                      alt="Logo preview"
                      className="w-12 h-12 rounded-lg object-contain bg-gray-800 border border-gray-700 p-1"
                    />
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      className="text-sm text-blue-400 hover:text-blue-300 font-medium transition-colors"
                    >
                      Change
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="w-full border border-dashed border-gray-700 rounded-lg px-4 py-5 text-sm text-gray-500 hover:border-gray-600 hover:text-gray-400 transition-colors text-center"
                  >
                    Click to upload PNG, JPG, or SVG
                  </button>
                )}
              </div>
            </div>
          )}

          {/* Step 3 — Your audience */}
          {step === 3 && (
            <div className="space-y-5">
              <p className="text-xs font-bold text-gray-500 uppercase tracking-widest mb-4">
                {prospectId ? "Step 2 of 2 — Your audience" : "Step 3 of 3 — Your audience"}
              </p>
              <div>
                <label className={LABEL}>
                  Who do you typically work with?{" "}
                  <span className="text-gray-600 font-normal">(optional)</span>
                </label>
                <textarea
                  className={FIELD + " h-20 resize-none"}
                  value={form.audience}
                  onChange={(e) => set("audience", e.target.value)}
                  placeholder="e.g. Small business owners in the healthcare space looking to scale..."
                />
              </div>
              <div>
                <label className={LABEL}>
                  What topics matter most to your audience?{" "}
                  <span className="text-gray-600 font-normal">(optional)</span>
                </label>
                <div className="flex flex-wrap gap-2 mt-1">
                  {TOPIC_CHIPS.map((topic) => {
                    const selected = form.topics.includes(topic);
                    return (
                      <button
                        key={topic}
                        type="button"
                        onClick={() => toggleTopic(topic)}
                        className="px-3 py-1.5 rounded-full text-xs font-semibold border transition-all"
                        style={{
                          backgroundColor: selected ? "#3b82f620" : "transparent",
                          borderColor: selected ? "#3b82f6" : "#374151",
                          color: selected ? "#93c5fd" : "#6b7280",
                        }}
                      >
                        {selected ? "✓ " : ""}
                        {topic}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {/* Error */}
          {status === "error" && (
            <p className="text-red-400 text-sm mt-4">{errorMsg}</p>
          )}

          {/* Navigation */}
          <div
            className={`flex gap-3 mt-6 ${step > 1 ? "justify-between" : "justify-end"}`}
          >
            {step > 1 && (
              <button
                type="button"
                onClick={() => setStep((s) => s - 1)}
                className="px-4 py-2.5 rounded-lg text-sm font-semibold text-gray-400 hover:text-gray-200 transition-colors"
              >
                ← Back
              </button>
            )}
            {step < 3 ? (
              <button
                type="button"
                onClick={() => setStep((s) => s + 1)}
                disabled={!canAdvance()}
                className="px-6 py-2.5 rounded-lg text-sm font-bold bg-blue-600 hover:bg-blue-700 disabled:opacity-40 disabled:cursor-not-allowed text-white transition-colors"
              >
                Continue →
              </button>
            ) : (
              <button
                type="button"
                onClick={handleSubmit}
                disabled={status === "submitting"}
                className="px-6 py-2.5 rounded-lg text-sm font-bold bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white transition-colors"
              >
                {status === "submitting"
                  ? "Building your sample..."
                  : "Build My Newsletter →"}
              </button>
            )}
          </div>
        </div>

        <p className="text-xs text-gray-600 text-center mt-4">
          No credit card required · We&apos;ll email you when it&apos;s ready
        </p>
      </div>
    </div>
  );
}
