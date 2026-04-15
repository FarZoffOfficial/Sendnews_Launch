import { useEffect, useRef, useState } from "react";
import { Check, ArrowRight, Loader2 } from "lucide-react";

const TIERS = [
  {
    id: 4,
    name: "Full Custom + Lead Engine",
    tagline: "Turn every reader into a potential client.",
    features: [
      "Everything in Full Custom",
      "Embedded lead-capture form inside the newsletter",
      "Prospect inquiries flow directly to you",
      "Turn passive readers into booked calls",
    ],
    accent: "#2563eb",
    badge: "Most Popular",
  },
  {
    id: 3,
    name: "Full Custom",
    tagline: "Your brand. Your voice. Fully automated.",
    features: [
      "Everything in Branded + Conversion",
      "Custom copy written in your voice and tone",
      "Your color palette and typography throughout",
      "Custom sections — featured spotlights, intros, calls-to-action",
    ],
    accent: "#1a1a2e",
    badge: null,
  },
  {
    id: 2,
    name: "Branded + Conversion",
    tagline: "Drive real traffic back to your business.",
    features: [
      "Everything in Branded",
      "Custom CTA buttons linked to your offers",
      "Links to your booking page, products, or lead magnets",
      "Curated industry articles your audience will actually read",
    ],
    accent: "#0f3460",
    badge: null,
  },
  {
    id: 1,
    name: "Branded",
    tagline: "Stay consistent. Stay visible.",
    features: [
      "Your logo and business name on every send",
      "AI-curated articles relevant to your industry",
      "Automated delivery to your leads on schedule",
      "Standard newsletter template",
    ],
    accent: "#64748b",
    badge: null,
  },
];

function useIsBelowLg() {
  const [isBelowLg, setIsBelowLg] = useState<boolean>(() => {
    if (typeof window !== "undefined") return window.innerWidth < 1024;
    return false;
  });

  useEffect(() => {
    const mql = window.matchMedia("(max-width: 1023px)");
    const onChange = () => setIsBelowLg(mql.matches);
    mql.addEventListener("change", onChange);
    setIsBelowLg(mql.matches);
    return () => mql.removeEventListener("change", onChange);
  }, []);

  return isBelowLg;
}

function ArticleCard({ image, title, hook }: { image: string; title: string; hook: string }) {
  return (
    <div className="border-b border-gray-100 pb-3 last:border-0 last:pb-0 flex gap-3 items-start">
      <img src={image} alt={title} className="w-16 h-16 object-cover rounded-lg shrink-0" />
      <div className="min-w-0">
        <p className="font-bold text-[#1a1a2e] text-[11px] leading-snug mb-1">{title}</p>
        <p className="text-gray-500 text-[10px] leading-relaxed mb-1 line-clamp-2">{hook}</p>
        <span className="text-[#1a3a5c] text-[10px] font-bold">Read →</span>
      </div>
    </div>
  );
}

function NewsletterPreview({ activeTier, companyName }: { activeTier: number; companyName?: string }) {
  const displayName = companyName || "Acme Consulting";
  const initials = displayName.split(" ").map((w: string) => w[0]).slice(0, 2).join("").toUpperCase();
  function show(minTier: number) {
    return activeTier >= minTier;
  }
  const collapse = "overflow-hidden";
  const transition = { transition: "max-height 0.4s ease, opacity 0.4s ease" };

  return (
    <div className="w-full max-w-[400px] mx-auto rounded-2xl overflow-hidden border border-gray-200 shadow-xl bg-white text-sm select-none">
      {/* Navy gradient header */}
      <div style={{ background: "linear-gradient(160deg, #1a3a5c 0%, #0f2744 100%)", padding: "16px 20px" }}>
        <div style={{ fontSize: "8px", letterSpacing: "2px", color: "rgba(255,255,255,0.4)", textTransform: "uppercase", marginBottom: "12px", fontFamily: "sans-serif" }}>
          Weekly Industry Brief
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
          <div style={{ width: "46px", height: "46px", borderRadius: "50%", background: "rgba(255,255,255,0.15)", border: "2px solid rgba(255,255,255,0.8)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "15px", fontWeight: "800", color: "#ffffff", flexShrink: 0 }}>
            {initials}
          </div>
          <div>
            <div style={{ fontSize: "15px", fontWeight: "800", color: "#ffffff", lineHeight: "1.1" }}>{displayName}</div>
            <div style={{ fontSize: "10px", color: "rgba(255,255,255,0.55)", marginTop: "3px" }}>Industry Newsletter</div>
          </div>
        </div>
      </div>

      {/* Custom copy — tier 3+ */}
      <div className={collapse} style={{ maxHeight: show(3) ? "200px" : "0px", opacity: show(3) ? 1 : 0, ...transition }}>
        <div className="px-4 pt-3 pb-1">
          <div className="bg-blue-50 border border-blue-100 rounded-xl px-3 py-2.5">
            <p className="text-[#1a3a5c] font-bold text-[11px] leading-snug mb-1">
              The market moves fast. Your clients need a guide who keeps up.
            </p>
            <p className="text-gray-500 text-[10px] leading-relaxed">
              Every week we curate the insights that matter most — so you show up as the authority, not just another vendor.
            </p>
          </div>
        </div>
      </div>

      {/* Articles */}
      <div className="px-4 pt-3 pb-3 space-y-3">
        <div className="text-[8px] font-bold uppercase tracking-widest text-[#1a3a5c]">This Week In Business</div>
        <ArticleCard
          image="https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=600&q=80"
          title="How Newsletter Marketing Scaled This Agency to $2M ARR"
          hook="Consistent email campaigns outperformed paid ads by 4x in lead quality."
        />
        <ArticleCard
          image="https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=600&q=80"
          title="Open Rates Are Up 34% for Brands That Send Weekly"
          hook="Weekly senders are building audiences faster than any other channel in 2025."
        />
      </div>

      {/* CTA — tier 2+ */}
      <div className={collapse} style={{ maxHeight: show(2) ? "140px" : "0px", opacity: show(2) ? 1 : 0, ...transition }}>
        <div className="px-4 pb-4">
          <div style={{ background: "linear-gradient(135deg, #1a3a5c, #0f2744)", borderRadius: "8px", padding: "12px" }}>
            <p style={{ color: "rgba(255,255,255,0.75)", fontSize: "10px", marginBottom: "8px", textAlign: "center", fontFamily: "sans-serif" }}>Ready to grow on autopilot?</p>
            <div style={{ display: "flex", gap: "6px" }}>
              <a href="https://calendly.com/admin-sendnews/30min" target="_blank" rel="noopener noreferrer" style={{ flex: 1, display: "block", background: "#ffffff", color: "#1a3a5c", fontFamily: "sans-serif", fontWeight: "700", fontSize: "9px", padding: "7px 4px", borderRadius: "5px", textDecoration: "none", textAlign: "center" }}>Book a Call →</a>
              <a href="https://calendly.com/admin-sendnews/30min" target="_blank" rel="noopener noreferrer" style={{ flex: 1, display: "block", border: "1px solid rgba(255,255,255,0.3)", color: "#ffffff", fontFamily: "sans-serif", fontWeight: "600", fontSize: "9px", padding: "7px 4px", borderRadius: "5px", textDecoration: "none", textAlign: "center" }}>See What We Do</a>
            </div>
          </div>
        </div>
      </div>

      {/* Lead form — tier 4 */}
      <div className={collapse} style={{ maxHeight: show(4) ? "200px" : "0px", opacity: show(4) ? 1 : 0, ...transition }}>
        <div className="px-4 pb-4">
          <div className="bg-blue-50 border border-blue-200 rounded-xl p-3 space-y-1.5">
            <p className="text-[#1a3a5c] font-bold text-[11px]">Interested in our services?</p>
            <p className="text-gray-400 text-[10px]">Drop your info and we'll reach out within 24 hours.</p>
            <div className="space-y-1.5">
              <div className="bg-white border border-gray-200 rounded-lg px-2.5 py-1.5 text-gray-400 text-[10px]">Your name</div>
              <div className="bg-white border border-gray-200 rounded-lg px-2.5 py-1.5 text-gray-400 text-[10px]">Your email</div>
              <div className="w-full text-white text-[10px] font-bold py-2 rounded-lg text-center" style={{ background: "#1a3a5c" }}>Send My Info →</div>
            </div>
          </div>
        </div>
      </div>

      <div className="px-4 py-3 border-t border-gray-100 text-center text-[10px] text-gray-400">
        Powered by Sendnews · Unsubscribe
      </div>
    </div>
  );
}

function SectionRemovedTag({ label, visible }: { label: string; visible: boolean }) {
  return (
    <div
      className="overflow-hidden"
      style={{ maxHeight: visible ? "40px" : "0px", opacity: visible ? 1 : 0, transition: "max-height 0.4s ease, opacity 0.4s ease" }}
    >
      <div className="flex items-center gap-2 py-1.5">
        <div className="h-px flex-1 bg-gray-200" />
        <span className="text-gray-400 text-[10px] font-semibold uppercase tracking-widest line-through">{label} not included</span>
        <div className="h-px flex-1 bg-gray-200" />
      </div>
    </div>
  );
}

function ProspectNewsletterPreview({ html }: { html: string }) {
  const [height, setHeight] = useState(600);

  function handleLoad(e: React.SyntheticEvent<HTMLIFrameElement>) {
    const doc = e.currentTarget.contentDocument;
    if (doc) setHeight(doc.documentElement.scrollHeight);
  }

  return (
    <div className="w-full rounded-2xl overflow-hidden border border-gray-200 shadow-xl">
      <iframe
        srcDoc={html}
        title="Your Newsletter Preview"
        className="w-full"
        style={{ height, display: "block" }}
        sandbox="allow-same-origin"
        onLoad={handleLoad}
      />
    </div>
  );
}

function MobileCarousel({ setActiveTier, companyName }: { activeTier: number; setActiveTier: (id: number) => void; companyName?: string }) {
  const [expanded, setExpanded] = useState<number | null>(null);
  const orderedTiers = [...TIERS].reverse(); // [1, 2, 3, 4]

  const open = (tierId: number) => {
    setExpanded(tierId);
    setActiveTier(tierId);
  };

  // Expanded view — full newsletter + features
  if (expanded !== null) {
    const tier = TIERS.find((t) => t.id === expanded)!;
    return (
      <div className="px-4 pb-16">
        <button
          onClick={() => setExpanded(null)}
          className="flex items-center gap-1 text-sm font-semibold text-[#2563eb] mb-5"
          data-testid="button-back-to-grid"
        >
          ← All tiers
        </button>

        <div className="flex items-center gap-2 mb-1">
          <span className="text-xs font-bold uppercase tracking-widest" style={{ color: tier.accent }}>
            Tier {tier.id}
          </span>
          {tier.badge && (
            <span className="text-[10px] font-bold bg-[#2563eb]/10 text-[#2563eb] px-2 py-0.5 rounded-full border border-[#2563eb]/20">
              {tier.badge}
            </span>
          )}
        </div>
        <h2 className="text-xl font-bold text-[#1a1a2e] mb-1">{tier.name}</h2>
        <p className="text-gray-500 text-sm mb-5">{tier.tagline}</p>

        <NewsletterPreview activeTier={tier.id} companyName={companyName} />
        <div className="mt-2 space-y-1 mb-6">
          <SectionRemovedTag label="Lead Engine" visible={tier.id < 4} />
          <SectionRemovedTag label="Brand Voice & Custom Copy" visible={tier.id < 3} />
          <SectionRemovedTag label="Custom CTAs & Links" visible={tier.id < 2} />
        </div>

        <div
          className="rounded-2xl border p-6"
          style={{
            borderColor: tier.accent,
            backgroundColor: tier.accent + "08",
            boxShadow: `0 8px 40px ${tier.accent}18`,
          }}
          data-testid={`card-tier-${tier.id}`}
        >
          <ul className="space-y-3 mb-6">
            {tier.features.map((f) => (
              <li key={f} className="flex items-start gap-3">
                <div className="w-5 h-5 rounded-full flex items-center justify-center shrink-0 mt-0.5" style={{ backgroundColor: tier.accent + "15" }}>
                  <Check className="w-3 h-3" style={{ color: tier.accent }} strokeWidth={3} />
                </div>
                <span className="text-gray-600 text-sm leading-relaxed">{f}</span>
              </li>
            ))}
          </ul>
          <a
            href="https://calendly.com/admin-sendnews/30min"
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center justify-center gap-2 font-semibold py-3 rounded-xl text-sm"
            style={{ backgroundColor: tier.accent, color: "#fff" }}
            data-testid={`button-tier-${tier.id}-cta`}
          >
            {tier.id === 4 ? "Get Started — Best Value" : `Start with ${tier.name}`}
            <ArrowRight className="w-4 h-4" />
          </a>
        </div>
      </div>
    );
  }

  // Grid view — 2×2 thumbnail overview
  return (
    <div className="px-4 pb-16">
      <p className="text-center text-xs text-gray-400 mb-4 uppercase tracking-widest font-semibold">
        Tap any tier to see full details
      </p>
      <div className="grid grid-cols-2 gap-3" data-testid="mobile-tier-grid">
        {orderedTiers.map((tier) => (
          <button
            key={tier.id}
            onClick={() => open(tier.id)}
            data-testid={`grid-tile-tier-${tier.id}`}
            className="text-left rounded-2xl border-2 overflow-hidden bg-white active:scale-95 transition-transform duration-150"
            style={{ borderColor: tier.id === 4 ? "#2563eb" : "#e5e7eb" }}
          >
            {/* Tier label header */}
            <div className="px-3 pt-3 pb-2 flex items-center justify-between">
              <div>
                <span className="text-[10px] font-bold uppercase tracking-wider block" style={{ color: tier.accent }}>
                  Tier {tier.id}
                </span>
                <span className="text-[11px] font-bold text-[#1a1a2e] leading-tight block">{tier.name}</span>
              </div>
              {tier.badge && (
                <span className="text-[8px] font-bold bg-[#2563eb] text-white px-1.5 py-0.5 rounded-full leading-tight">
                  ★ Top
                </span>
              )}
            </div>

            {/* Scaled newsletter thumbnail */}
            <div style={{ height: "210px", overflow: "hidden", position: "relative" }}>
              <div style={{ zoom: 0.42, pointerEvents: "none", width: "100%" }}>
                <NewsletterPreview activeTier={tier.id} companyName={companyName} />
              </div>
              {/* Fade at bottom */}
              <div
                style={{
                  position: "absolute",
                  bottom: 0,
                  left: 0,
                  right: 0,
                  height: "48px",
                  background: "linear-gradient(to bottom, transparent, white)",
                }}
              />
            </div>
          </button>
        ))}
      </div>
    </div>
  );
}

export default function Pricing() {
  const [activeTier, setActiveTier] = useState(4);
  const [scrolled, setScrolled] = useState(false);
  const tierRefs = useRef<(HTMLDivElement | null)[]>([]);
  const rafRef = useRef<number | null>(null);
  const isMobile = useIsBelowLg();
  const [prospect, setProspect] = useState<{ company_name?: string; html_preview?: string } | null>(null);
  const [prospectLoading, setProspectLoading] = useState(false);
  const [newsletterReady, setNewsletterReady] = useState(false);
  const [showRealNewsletter, setShowRealNewsletter] = useState(false);
  const pollRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const id = params.get("id");
    if (!id) return;

    setProspectLoading(true);

    const fetchProspect = () =>
      fetch(`/api/prospect/${id}`)
        .then((r) => r.json())
        .then((data) => {
          setProspect(data);
          if (data?.html_preview) {
            setNewsletterReady(true);
            if (pollRef.current) clearInterval(pollRef.current);
          }
        })
        .catch(() => {});

    fetchProspect().finally(() => setProspectLoading(false));

    // Poll every 5s until html_preview is ready
    pollRef.current = setInterval(fetchProspect, 5000);
    return () => { if (pollRef.current) clearInterval(pollRef.current); };
  }, []);

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 50);
      if (rafRef.current) return;
      rafRef.current = requestAnimationFrame(() => {
        rafRef.current = null;
        const mid = window.innerHeight / 2;
        for (let i = 0; i < tierRefs.current.length; i++) {
          const el = tierRefs.current[i];
          if (!el) continue;
          const { top, bottom } = el.getBoundingClientRect();
          if (top <= mid && bottom >= mid) {
            setActiveTier(TIERS[i].id);
            break;
          }
        }
      });
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, []);

  const activeTierData = TIERS.find((t) => t.id === activeTier)!;

  return (
    <div className="min-h-screen bg-white text-[#1a1a2e]">
      <nav className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${scrolled ? "bg-white/80 backdrop-blur-lg border-b border-gray-200 shadow-sm" : "bg-transparent"}`}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-[72px]">
            <a href="/" className="flex items-center gap-1 text-xl font-bold text-[#1a1a2e]">
              Sendnews<span className="text-[#2563eb]">.ai</span>
            </a>
            <div className="flex items-center gap-4">
              <a href="/" className="text-sm font-medium text-gray-600 hover:text-[#1a1a2e] transition-colors">← Back</a>
              <a
                href="https://calendly.com/admin-sendnews/30min"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 bg-[#1a1a2e] hover:bg-[#16213e] text-white px-5 py-2.5 text-sm font-semibold rounded-full transition-all duration-300"
                data-testid="button-nav-book-call"
              >
                Book a Call <ArrowRight className="w-3.5 h-3.5" />
              </a>
            </div>
          </div>
        </div>
      </nav>

      <div className="text-center pt-36 pb-12 px-6 bg-gradient-to-b from-blue-50/40 to-white">
        <span className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#2563eb]/10 text-[#2563eb] text-sm font-semibold mb-6">
          Plans & Pricing
        </span>
        <h1 className="text-4xl sm:text-5xl font-extrabold text-[#1a1a2e] mb-4">
          {prospect?.company_name ? `Here's what ${prospect.company_name}'s newsletter looks like.` : "Choose your level of impact"}
        </h1>
        <p className="text-gray-600 text-lg max-w-xl mx-auto">
          {prospect?.company_name
            ? "Scroll through the tiers to see exactly what's included at each level. Pick the plan that fits your goals."
            : isMobile
              ? "Swipe through the tiers. Each slide shows exactly what that plan includes."
              : "Scroll through the tiers. Watch the newsletter update in real time to show exactly what each plan includes."}
        </p>
      </div>

      {isMobile ? (
        <div>
          <MobileCarousel activeTier={activeTier} setActiveTier={setActiveTier} companyName={prospect?.company_name} />
        </div>
      ) : (
        <div className="max-w-6xl mx-auto px-6 pb-32 flex flex-col lg:flex-row gap-16 items-start">
          <div className="lg:w-1/2 lg:sticky lg:top-28">
            <div className="mb-4 flex items-center justify-between">
              <span className="text-xs text-gray-400 uppercase tracking-widest font-semibold">
                {prospect?.company_name ? `${prospect.company_name}'s Newsletter` : "Live Preview"}
              </span>
              {!prospect?.html_preview && (
                <span
                  className="text-xs font-bold px-3 py-1 rounded-full border"
                  style={{
                    color: activeTierData.accent,
                    borderColor: activeTierData.accent + "44",
                    backgroundColor: activeTierData.accent + "0d",
                  }}
                >
                  Tier {activeTier} — {activeTierData.name}
                </span>
              )}
            </div>

            {prospectLoading ? (
              <div className="w-full flex items-center justify-center" style={{ height: "520px" }}>
                <Loader2 className="w-8 h-8 animate-spin text-[#2563eb]" />
              </div>
            ) : showRealNewsletter && prospect?.html_preview ? (
              <ProspectNewsletterPreview html={prospect.html_preview} />
            ) : (
              <>
                {newsletterReady && !showRealNewsletter && (
                  <div className="mb-4 rounded-2xl overflow-hidden border border-green-200 bg-green-50 p-5">
                    <div className="flex items-start gap-3">
                      <div className="w-9 h-9 rounded-full bg-green-500 flex items-center justify-center shrink-0">
                        <Check className="w-5 h-5 text-white" strokeWidth={3} />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="font-bold text-green-900 text-sm mb-0.5">Your newsletter is ready.</p>
                        <p className="text-green-700 text-xs leading-relaxed mb-3">
                          We also emailed it to you — so you can get a feel for exactly what your customers will see. Win win. No brainer.
                        </p>
                        <button
                          onClick={() => setShowRealNewsletter(true)}
                          className="inline-flex items-center gap-2 bg-green-600 hover:bg-green-700 text-white text-sm font-bold px-4 py-2 rounded-xl transition-colors"
                        >
                          View My Newsletter <ArrowRight className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  </div>
                )}
                <div style={{ zoom: 0.6 }}>
                  <NewsletterPreview activeTier={activeTier} companyName={prospect?.company_name} />
                </div>
                <div className="mt-4 space-y-1">
                  <SectionRemovedTag label="Lead Engine" visible={activeTier < 4} />
                  <SectionRemovedTag label="Brand Voice & Custom Copy" visible={activeTier < 3} />
                  <SectionRemovedTag label="Custom CTAs & Links" visible={activeTier < 2} />
                </div>
              </>
            )}
          </div>

          <div className="lg:w-1/2 space-y-6">
            {TIERS.map((tier, index) => {
              const isActive = activeTier === tier.id;
              return (
                <div
                  key={tier.id}
                  ref={(el) => { tierRefs.current[index] = el; }}
                  className="min-h-[75vh] flex items-center"
                >
                  <div
                    className="w-full rounded-2xl border p-8 cursor-pointer transition-shadow duration-300"
                    style={{
                      borderColor: isActive ? tier.accent : "#e5e7eb",
                      backgroundColor: isActive ? tier.accent + "08" : "#ffffff",
                      boxShadow: isActive ? `0 8px 40px ${tier.accent}18` : "0 1px 4px rgba(0,0,0,0.06)",
                    }}
                    onClick={() => setActiveTier(tier.id)}
                    data-testid={`card-tier-${tier.id}`}
                  >
                    <div className="flex items-start justify-between mb-6 gap-3">
                      <div>
                        <div className="flex items-center gap-2 mb-1">
                          <span className="text-xs font-bold uppercase tracking-widest" style={{ color: tier.accent }}>
                            Tier {tier.id}
                          </span>
                          {tier.badge && (
                            <span className="bg-[#2563eb]/10 text-[#2563eb] text-[10px] font-bold uppercase tracking-wide px-2 py-0.5 rounded-full border border-[#2563eb]/20">
                              {tier.badge}
                            </span>
                          )}
                        </div>
                        <h3 className="text-2xl font-bold text-[#1a1a2e]">{tier.name}</h3>
                        <p className="text-gray-500 text-sm mt-1">{tier.tagline}</p>
                      </div>
                      <div
                        className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0 font-black text-base"
                        style={{ backgroundColor: tier.accent + "15", color: tier.accent }}
                      >
                        {tier.id}
                      </div>
                    </div>

                    <ul className="space-y-3 mb-8">
                      {tier.features.map((f) => (
                        <li key={f} className="flex items-start gap-3">
                          <div className="w-5 h-5 rounded-full flex items-center justify-center shrink-0 mt-0.5" style={{ backgroundColor: tier.accent + "15" }}>
                            <Check className="w-3 h-3" style={{ color: tier.accent }} strokeWidth={3} />
                          </div>
                          <span className="text-gray-600 text-sm leading-relaxed">{f}</span>
                        </li>
                      ))}
                    </ul>

                    <a
                      href="https://calendly.com/admin-sendnews/30min"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center justify-center gap-2 font-semibold py-3.5 rounded-xl text-sm transition-all duration-200 group"
                      style={{
                        backgroundColor: isActive ? tier.accent : "transparent",
                        color: isActive ? "#fff" : tier.accent,
                        border: `1.5px solid ${tier.accent}`,
                      }}
                      data-testid={`button-tier-${tier.id}-cta`}
                    >
                      {tier.id === 4 ? "Get Started — Best Value" : `Start with ${tier.name}`}
                      <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform duration-200" />
                    </a>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      <footer className="py-12 bg-[#1a1a2e]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <p className="text-gray-400 mb-4">Sendnews.ai | Irvine, CA</p>
          <p className="text-gray-500 text-sm">© {new Date().getFullYear()} Sendnews.ai. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
}
