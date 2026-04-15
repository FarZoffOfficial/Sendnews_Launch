import { useState, useRef } from "react";
import { ArrowRight, Loader2 } from "lucide-react";

const FIELD = "w-full border border-gray-200 rounded-xl px-4 py-3 text-sm text-gray-800 focus:outline-none focus:border-[#2563eb] focus:ring-2 focus:ring-[#2563eb]/10 transition-all";
const LABEL = "block text-sm font-semibold text-[#1a1a2e] mb-2";

const TOPICS = [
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
  "Tips & Tactics",
];

export default function IntakeStep2() {
  const params = new URLSearchParams(window.location.search);
  const prospectId = params.get("id");

  const [form, setForm] = useState({
    websiteUrl: "",
    bookingLink: "",
    specialty: "",
    location: "",
    audience: "",
    topics: [] as string[],
  });
  const [logoFile, setLogoFile] = useState<File | null>(null);
  const [logoPreview, setLogoPreview] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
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

  async function uploadLogo(): Promise<string> {
    if (!logoFile || !prospectId) return "";
    return new Promise((resolve) => {
      const reader = new FileReader();
      reader.onload = async () => {
        const base64 = (reader.result as string).split(",")[1];
        const ext = logoFile.name.split(".").pop() || "png";
        try {
          const res = await fetch("/api/upload-logo", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ id: prospectId, base64, mimeType: logoFile.type, ext }),
          });
          const data = await res.json();
          resolve(data.url || "");
        } catch {
          resolve("");
        }
      };
      reader.readAsDataURL(logoFile);
    });
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!prospectId) {
      setError("Invalid link — please use the link from your email.");
      return;
    }
    setSubmitting(true);
    setError("");

    try {
      const logoUrl = await uploadLogo();

      const res = await fetch("/api/intake/step-2", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: prospectId,
          websiteUrl: form.websiteUrl,
          bookingLink: form.bookingLink,
          specialty: form.specialty,
          location: form.location,
          audience: form.audience,
          topics: form.topics.join(", "),
          logoUrl,
        }),
      });

      if (!res.ok) throw new Error("Submission failed");
      window.location.href = `/pricing?id=${prospectId}`;
    } catch {
      setError("Something went wrong. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  if (!prospectId) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center px-4">
        <div className="text-center max-w-md">
          <p className="text-gray-500 text-lg">Invalid link. Please use the link from your email.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Nav */}
      <nav className="bg-white border-b border-gray-200 px-6 py-4 flex items-center justify-between">
        <a href="/" className="text-xl font-bold text-[#1a1a2e]">
          Sendnews<span className="text-[#2563eb]">.ai</span>
        </a>
        <span className="text-sm text-gray-500">Final step</span>
      </nav>

      {/* Header */}
      <div className="max-w-2xl mx-auto px-4 pt-12 pb-8 text-center">
        <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#2563eb]/10 text-[#2563eb] text-sm font-semibold mb-6">
          Almost there — takes 2 minutes
        </div>
        <h1 className="text-3xl sm:text-4xl font-extrabold text-[#1a1a2e] mb-3">
          Let's brand your newsletter
        </h1>
        <p className="text-gray-600 text-lg">
          A few quick details so your newsletter looks and feels completely like you.
        </p>
      </div>

      {/* Form */}
      <form onSubmit={handleSubmit} className="max-w-2xl mx-auto px-4 pb-20 space-y-6">

        {/* Brand assets */}
        <div className="bg-white rounded-2xl border border-gray-200 shadow-sm p-6 sm:p-8 space-y-6">
          <h2 className="text-lg font-bold text-[#1a1a2e]">Your brand assets</h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            <div>
              <label className={LABEL}>Website URL <span className="text-gray-400 font-normal">(optional)</span></label>
              <input
                className={FIELD}
                placeholder="https://yourcompany.com"
                value={form.websiteUrl}
                onChange={(e) => set("websiteUrl", e.target.value)}
              />
            </div>
            <div>
              <label className={LABEL}>Booking link <span className="text-gray-400 font-normal">(optional)</span></label>
              <input
                className={FIELD}
                placeholder="https://calendly.com/yourname"
                value={form.bookingLink}
                onChange={(e) => set("bookingLink", e.target.value)}
              />
            </div>
          </div>

          <div>
            <label className={LABEL}>Logo <span className="text-gray-400 font-normal">(optional)</span></label>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/png,image/jpeg,image/webp,image/svg+xml"
              onChange={handleLogoChange}
              className="hidden"
            />
            {logoPreview ? (
              <div className="flex items-center gap-4">
                <img src={logoPreview} alt="Logo preview" className="w-14 h-14 rounded-xl object-contain border border-gray-200 p-1 bg-gray-50" />
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="text-sm text-[#2563eb] font-semibold hover:underline"
                >
                  Change logo
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="w-full border-2 border-dashed border-gray-200 rounded-xl px-4 py-6 text-sm text-gray-400 hover:border-[#2563eb] hover:text-[#2563eb] transition-colors text-center"
              >
                Click to upload PNG, JPG, or SVG
              </button>
            )}
          </div>
        </div>

        {/* Content preferences */}
        <div className="bg-white rounded-2xl border border-gray-200 shadow-sm p-6 sm:p-8 space-y-6">
          <h2 className="text-lg font-bold text-[#1a1a2e]">Content preferences</h2>

          <div>
            <label className={LABEL}>What's your niche or specialty?</label>
            <input
              className={FIELD}
              placeholder="e.g. Tax planning for dentists, Commercial real estate in Miami"
              value={form.specialty}
              onChange={(e) => set("specialty", e.target.value)}
            />
            <p className="text-xs text-gray-400 mt-1.5">This shapes what news and topics we pull into your newsletter.</p>
          </div>

          <div>
            <label className={LABEL}>What city or region do you serve? <span className="text-gray-400 font-normal">(optional)</span></label>
            <input
              className={FIELD}
              placeholder="e.g. Southern California, New York Metro, Nationwide"
              value={form.location}
              onChange={(e) => set("location", e.target.value)}
            />
          </div>

          <div>
            <label className={LABEL}>What topics matter most to your audience? <span className="text-gray-400 font-normal">(pick any)</span></label>
            <div className="flex flex-wrap gap-2 mt-1">
              {TOPICS.map((topic) => {
                const selected = form.topics.includes(topic);
                return (
                  <button
                    key={topic}
                    type="button"
                    onClick={() => toggleTopic(topic)}
                    className="px-3 py-1.5 rounded-full text-sm font-medium border transition-all"
                    style={{
                      backgroundColor: selected ? "#2563eb10" : "transparent",
                      borderColor: selected ? "#2563eb" : "#e5e7eb",
                      color: selected ? "#2563eb" : "#6b7280",
                    }}
                  >
                    {selected ? "✓ " : ""}{topic}
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <label className={LABEL}>Who do you typically work with? <span className="text-gray-400 font-normal">(optional)</span></label>
            <textarea
              className={FIELD + " h-20 resize-none"}
              placeholder="e.g. Small business owners in the healthcare space looking to scale..."
              value={form.audience}
              onChange={(e) => set("audience", e.target.value)}
            />
          </div>
        </div>

        {error && <p className="text-red-500 text-sm text-center">{error}</p>}

        <button
          type="submit"
          disabled={submitting}
          className="w-full flex items-center justify-center gap-2 bg-[#1a1a2e] hover:bg-[#16213e] disabled:opacity-60 text-white font-bold text-base py-4 rounded-xl transition-colors group"
        >
          {submitting ? (
            <><Loader2 className="w-5 h-5 animate-spin" /> Building your newsletter...</>
          ) : (
            <><span>Build My Newsletter</span><ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" /></>
          )}
        </button>

        <p className="text-center text-sm text-gray-400">
          No spam. We only send your requested newsletter sample.
        </p>
      </form>
    </div>
  );
}
