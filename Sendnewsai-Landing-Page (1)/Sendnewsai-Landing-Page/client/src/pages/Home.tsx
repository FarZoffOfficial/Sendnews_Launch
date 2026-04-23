import { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  ArrowRight,
  Sparkles,
  Target,
  Send,
  Check,
  Loader2,
  ChevronDown,
} from "lucide-react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { api } from "@shared/routes";
import {
  insertDemoRequestSchema,
  type InsertDemoRequest,
} from "@shared/schema";
import { useMutation } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import type { ReactNode } from "react";

// --- Utility Components ---

function FloatingOrb({
  className = "",
  color = "rgba(233, 69, 96, 0.15)",
  size = 300,
  delay = 0,
  duration = 6,
}: {
  className?: string;
  color?: string;
  size?: number;
  delay?: number;
  duration?: number;
}) {
  return (
    <motion.div
      className={`absolute rounded-full blur-3xl pointer-events-none ${className}`}
      style={{ width: size, height: size, background: color }}
      animate={{ y: [0, -30, 0], x: [0, 15, 0], scale: [1, 1.05, 1] }}
      transition={{ duration, delay, repeat: Infinity, ease: "easeInOut" }}
    />
  );
}

function ScrollReveal({
  children,
  className = "",
  delay = 0,
  duration = 0.7,
  y = 40,
}: {
  children: ReactNode;
  className?: string;
  delay?: number;
  duration?: number;
  y?: number;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{ duration, delay, ease: [0.22, 1, 0.36, 1] as const }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

function FeatureCard({
  icon,
  title,
  description,
  delay = 0,
}: {
  icon: ReactNode;
  title: string;
  description: string;
  delay?: number;
}) {
  return (
    <motion.div
      className="group relative p-8 rounded-2xl bg-white border border-gray-100 shadow-sm hover:shadow-xl transition-all duration-300"
      initial={{ opacity: 0, y: 60 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{ duration: 0.7, delay, ease: [0.22, 1, 0.36, 1] as const }}
      whileHover={{ y: -8 }}
    >
      <motion.div
        className="w-14 h-14 rounded-xl bg-gradient-to-br from-[#1a1a2e] to-[#0ea5e9] flex items-center justify-center mb-6 text-white"
        whileHover={{ scale: 1.1, rotate: 5 }}
        transition={{ duration: 0.3 }}
      >
        {icon}
      </motion.div>
      <h3 className="text-xl font-semibold text-gray-900 mb-3">{title}</h3>
      <p className="text-gray-600 leading-relaxed">{description}</p>
      <div className="absolute inset-0 rounded-2xl bg-gradient-to-br from-[#2563eb]/5 to-[#0ea5e9]/5 opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none" />
    </motion.div>
  );
}

// --- Sections ---

const Navbar = () => {
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 50);
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  return (
    <motion.nav
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        scrolled
          ? "bg-white/80 backdrop-blur-lg border-b border-gray-200 shadow-sm"
          : "bg-transparent"
      }`}
      initial={{ y: -20, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-[72px]">
          <motion.a
            href="#"
            className="flex items-center gap-1 text-xl font-bold text-[#1a1a2e]"
            whileHover={{ scale: 1.05 }}
            transition={{ duration: 0.2 }}
            data-testid="link-logo"
          >
            Sendnews<span className="text-[#2563eb]">.ai</span>
          </motion.a>
          <div className="flex items-center gap-4">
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
    </motion.nav>
  );
};

const Hero = ({ onCtaClick }: { onCtaClick: () => void }) => {
  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: { staggerChildren: 0.12, delayChildren: 0.2 },
    },
  };
  const itemVariants = {
    hidden: { opacity: 0, y: 24 },
    visible: {
      opacity: 1,
      y: 0,
      transition: { duration: 0.6, ease: [0.22, 1, 0.36, 1] as const },
    },
  };

  const stats = [
    { value: "5 min", label: "Setup time" },
    { value: "40%+", label: "Avg open rate" },
    { value: "Weekly", label: "Delivery" },
  ];

  return (
    <section className="relative min-h-screen flex items-center overflow-hidden bg-white pt-[72px]">
      {/* Background glow */}
      <FloatingOrb
        className="-top-20 left-1/4"
        color="rgba(37,99,235,0.07)"
        size={600}
        delay={0}
        duration={8}
      />
      <FloatingOrb
        className="top-1/2 -right-32"
        color="rgba(14,165,233,0.06)"
        size={500}
        delay={1.5}
        duration={7}
      />

      <div className="relative z-10 w-full max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-24">
        <div className="grid lg:grid-cols-2 gap-16 items-center">

          {/* ── Left: Copy ── */}
          <motion.div variants={containerVariants} initial="hidden" animate="visible">

            {/* Badge */}
            <motion.div variants={itemVariants} className="mb-6">
              <span className="inline-flex items-center gap-2 bg-[#2563eb]/10 border border-[#2563eb]/20 text-[#2563eb] text-xs font-semibold px-4 py-1.5 rounded-full uppercase tracking-widest">
                <Sparkles className="w-3 h-3" /> AI-Powered · Done For You
              </span>
            </motion.div>

            {/* Headline */}
            <motion.h1
              className="text-5xl sm:text-6xl lg:text-7xl font-extrabold leading-[1.05] tracking-tight mb-6"
              variants={itemVariants}
            >
              <span className="text-[#1a1a2e]">Your Clients Are</span>
              <br />
              <span className="text-[#1a1a2e]">Forgetting You.</span>
              <br />
              <span className="text-[#2563eb]">We Fix That.</span>
            </motion.h1>

            {/* Subtext */}
            <motion.p
              className="text-lg text-gray-600 leading-relaxed mb-8 max-w-lg"
              variants={itemVariants}
            >
              Sendnews builds and sends a branded, AI-curated newsletter to your
              clients every week. Your logo. Your colors. Your name on it.
              Zero writing from you.
            </motion.p>

            {/* Bullet points */}
            <motion.ul className="space-y-3 mb-10" variants={itemVariants}>
              {[
                "Set up once — we handle everything after that",
                "Curated industry news, written in your voice",
                "Your clients think you wrote every word",
              ].map((point) => (
                <li key={point} className="flex items-center gap-3 text-gray-700">
                  <span className="w-5 h-5 rounded-full bg-[#2563eb]/20 border border-[#2563eb]/40 flex items-center justify-center shrink-0">
                    <Check className="w-3 h-3 text-[#2563eb]" />
                  </span>
                  {point}
                </li>
              ))}
            </motion.ul>

            {/* CTAs */}
            <motion.div className="flex flex-col sm:flex-row gap-3 mb-8" variants={itemVariants}>
              <Button
                onClick={onCtaClick}
                size="lg"
                className="bg-[#2563eb] hover:bg-[#1d4ed8] text-white px-8 py-4 text-base font-semibold rounded-full shadow-lg shadow-blue-900/40 hover:shadow-blue-800/50 transition-all duration-300 group border-0"
                data-testid="button-cta-hero"
              >
                Get Your Free Sample Newsletter
                <ArrowRight className="w-4 h-4 ml-2 group-hover:translate-x-1 transition-transform duration-200" />
              </Button>
              <a
                href="https://calendly.com/admin-sendnews/30min"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 border border-gray-300 text-gray-700 hover:bg-gray-50 px-7 py-4 text-base font-semibold rounded-full transition-all duration-300"
                data-testid="button-book-call"
              >
                Book a Strategy Call
              </a>
            </motion.div>

            {/* Stats row */}
            <motion.div className="flex items-center gap-8 pt-6 border-t border-gray-200" variants={itemVariants}>
              {stats.map((s) => (
                <div key={s.label}>
                  <div className="text-2xl font-bold text-[#1a1a2e]">{s.value}</div>
                  <div className="text-xs text-gray-500 mt-0.5">{s.label}</div>
                </div>
              ))}
            </motion.div>
          </motion.div>

          {/* ── Right: Results dashboard cards ── */}
          <motion.div
            className="hidden lg:flex items-center justify-center"
            initial={{ opacity: 0, x: 50 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.9, delay: 0.5, ease: [0.22, 1, 0.36, 1] }}
          >
            <div className="relative w-full max-w-[380px]">

              {/* Back card — depth effect */}
              <div className="absolute top-6 left-6 right-0 bottom-0 rounded-2xl bg-[#1e2d45] border border-white/5 shadow-xl" />

              {/* Main card */}
              <div className="relative bg-[#111827] rounded-2xl border border-white/10 shadow-2xl overflow-hidden">

                {/* Card header */}
                <div className="flex items-center justify-between px-5 py-4 border-b border-white/8">
                  <div className="flex items-center gap-2">
                    <div className="w-2 h-2 rounded-full bg-emerald-400 shadow-sm shadow-emerald-400/50" />
                    <span className="text-xs font-semibold text-gray-400 uppercase tracking-wider">Newsletter Sent</span>
                  </div>
                  <span className="text-xs text-gray-600">This morning</span>
                </div>

                <div className="p-5">
                  {/* Newsletter identity */}
                  <div className="flex items-center gap-3 mb-5">
                    <div className="w-10 h-10 rounded-xl bg-[#1a3a5c] flex items-center justify-center text-white font-bold text-sm shrink-0">
                      ER
                    </div>
                    <div>
                      <div className="text-white font-semibold text-sm">The Property Insider</div>
                      <div className="text-gray-500 text-xs">Example Realty Co. · Real Estate</div>
                    </div>
                  </div>

                  {/* Metrics */}
                  <div className="space-y-4 mb-5">
                    <div>
                      <div className="flex justify-between items-center mb-1.5">
                        <span className="text-xs text-gray-500">Open Rate</span>
                        <span className="text-sm font-bold text-white">44%</span>
                      </div>
                      <div className="h-1.5 bg-white/8 rounded-full overflow-hidden">
                        <motion.div
                          className="h-full bg-gradient-to-r from-[#2563eb] to-[#0ea5e9] rounded-full"
                          initial={{ width: 0 }}
                          animate={{ width: "44%" }}
                          transition={{ duration: 1.2, delay: 1, ease: "easeOut" }}
                        />
                      </div>
                    </div>
                    <div>
                      <div className="flex justify-between items-center mb-1.5">
                        <span className="text-xs text-gray-500">Click Rate</span>
                        <span className="text-sm font-bold text-white">12%</span>
                      </div>
                      <div className="h-1.5 bg-white/8 rounded-full overflow-hidden">
                        <motion.div
                          className="h-full bg-gradient-to-r from-emerald-500 to-teal-400 rounded-full"
                          initial={{ width: 0 }}
                          animate={{ width: "12%" }}
                          transition={{ duration: 1.2, delay: 1.2, ease: "easeOut" }}
                        />
                      </div>
                    </div>
                  </div>

                  {/* Delivery count */}
                  <div className="flex items-center justify-between bg-white/4 rounded-xl px-4 py-3 mb-5">
                    <div>
                      <div className="text-xs text-gray-500 mb-0.5">Delivered to</div>
                      <div className="text-white font-bold">412 clients</div>
                    </div>
                    <div className="text-right">
                      <div className="text-xs text-gray-500 mb-0.5">Next issue</div>
                      <div className="text-white font-bold">In 6 days</div>
                    </div>
                  </div>

                  {/* Footer notification */}
                  <div className="flex items-center gap-2.5 bg-emerald-500/10 border border-emerald-500/20 rounded-xl px-4 py-3">
                    <div className="w-7 h-7 rounded-lg bg-emerald-500/20 flex items-center justify-center shrink-0">
                      <Send className="w-3.5 h-3.5 text-emerald-400" />
                    </div>
                    <div>
                      <div className="text-xs font-semibold text-emerald-400">Fully automated</div>
                      <div className="text-xs text-gray-500">No action needed from you</div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>

        </div>
      </div>

      {/* Bottom fade into next section */}
      <div className="absolute bottom-0 left-0 right-0 h-32 bg-gradient-to-t from-white/5 to-transparent pointer-events-none" />
    </section>
  );
};

const newsletters = [
  {
    label: "Real Estate",
    accentColor: "#1a3a5c",
    accentLight: "#eff6ff",
    businessName: "Example Realty Co.",
    publication: "The Property Insider",
    tagline: "Your local market, delivered weekly",
    website: "examplerealty.com",
    advisorName: "Jane Doe, Realtor®",
    advisorInitials: "JD",
    sender: "Jane Doe · Example Realty Co.",
    subject:
      "Spring Market Heats Up: New Listings, Buyer Competition & What Sellers Need to Know",
    date: "March 17, 2026 · Issue #52",
    intro:
      "Happy Monday! Spring inventory is picking up and buyer activity is strong. Here's your local market snapshot and what it means if you're thinking of buying or selling this season.",
    articles: [
      {
        tag: "MARKET UPDATE",
        headline:
          "Spring Listings Surge 18% — But Buyers Are Ready to Move Fast",
        body: "Active listings in our area jumped 18% from last month, giving buyers more options than we've seen since 2022. Despite the increase, well-priced homes are still going under contract within 12 days on average. If you're a seller, pricing strategy and presentation matter more than ever. If you're a buyer, getting pre-approved before touring is essential right now.",
      },
      {
        tag: "SELLER TIPS",
        headline: "3 Simple Upgrades That Add the Most Value Before Listing",
        body: "Fresh exterior paint, updated kitchen hardware, and professional staging consistently return the highest ROI for sellers in our market. In our recent listings, staged homes sold for an average of 6.4% more than comparable unstaged properties. Before you spend on big renovations, let's talk strategy — many sellers over-invest in the wrong areas.",
      },
    ],
    topOfMind: [
      {
        label: "Open House This Weekend",
        text: "4BR on Maple Ave — Saturday 1–4pm. Share with anyone looking!",
      },
      {
        label: "Rate Watch",
        text: "30-year fixed at 6.4% — the best window for buyers since last fall.",
      },
      {
        label: "Thinking of Selling?",
        text: "Spring is the #1 season for top-dollar offers. Let's talk timing.",
      },
    ],
    cta: "Get Your Free Home Valuation",
  },
  {
    label: "Mortgage",
    accentColor: "#0f4c6b",
    accentLight: "#e0f2fe",
    businessName: "Example Mortgage Co.",
    publication: "The Rate Report",
    tagline: "Your weekly home financing update",
    website: "examplemortgage.com",
    advisorName: "John Smith, CMB",
    advisorInitials: "JS",
    sender: "John Smith · Example Mortgage Co.",
    subject:
      "Rates Drop to 6.4% — Should You Refinance? This Week's Buyer Market Update",
    date: "March 17, 2026 · Issue #112",
    intro:
      "Great news — the 30-year fixed rate dipped below 6.5% for the first time since October. Here's what that means for buyers and current homeowners considering a refi.",
    articles: [
      {
        tag: "RATES",
        headline:
          "30-Year Fixed Drops to 6.4% — A Window for Buyers and Refinancers",
        body: "This week's Freddie Mac survey shows the 30-year fixed at 6.41%, down 18 basis points. For a $450,000 loan, that's roughly $60 less per month than 30 days ago. Buyers on the fence may want to lock in now — pre-approval timelines are shortening.",
      },
      {
        tag: "MARKET",
        headline: "Inventory Up 14% Year-Over-Year — More Choices for Buyers",
        body: "Active listing counts rose 14% nationally, giving buyers considerably more negotiating power than in 2023–24. Days-on-market has stretched to 38 days and seller concessions are back on the table. If you're pre-approved but still searching, now is the time to revisit your options.",
      },
    ],
    topOfMind: [
      {
        label: "Rate Lock Alert",
        text: "60-day rate locks available at no cost — act before the next Fed meeting.",
      },
      {
        label: "Refi Calculator",
        text: "Break-even on a refi is currently ~22 months for most clients.",
      },
      {
        label: "First-Time Buyers",
        text: "New down payment assistance programs available in your county.",
      },
    ],
    cta: "Check Your Refinance Eligibility",
  },
  {
    label: "Tech",
    accentColor: "#2d1b69",
    accentLight: "#f3f0ff",
    businessName: "Example Tech Co.",
    publication: "The Stack Weekly",
    tagline: "Industry insights for forward-thinking teams",
    website: "exampletech.io",
    advisorName: "Alex Sample, CEO",
    advisorInitials: "AS",
    sender: "Alex Sample · Example Tech Co.",
    subject:
      "AI Adoption Hits Inflection Point + What the New EU Tech Rules Mean for Your Business",
    date: "March 17, 2026 · Issue #67",
    intro:
      "Hey team — big week in tech. AI tooling is no longer optional for competitive businesses, and new regulatory shifts in Europe are affecting US companies faster than expected. Here's what's on our radar.",
    articles: [
      {
        tag: "AI & AUTOMATION",
        headline:
          "AI Adoption Reaches Inflection Point — Early Movers Are Pulling Away",
        body: "A new McKinsey report shows that companies who adopted AI workflows in 2024 are reporting 23% higher productivity gains than late adopters. The gap is widening. For mid-market businesses, the biggest wins are in customer support automation, internal knowledge management, and proposal generation. If you haven't started, the cost of waiting is now measurable.",
      },
      {
        tag: "REGULATION",
        headline: "EU AI Act Compliance Deadlines Are Closer Than You Think",
        body: "The EU AI Act's first compliance wave hits in August, and it applies to any company with EU customers — including US-based businesses. High-risk AI systems (HR tools, credit scoring, customer-facing AI) require documentation, auditing, and in some cases human oversight protocols. We're helping clients build compliance readiness into their product roadmaps now rather than retroactively.",
      },
    ],
    topOfMind: [
      {
        label: "Product Update",
        text: "Our Q1 release ships Friday — new integrations with Salesforce and HubSpot.",
      },
      {
        label: "Webinar",
        text: "Join us March 26: 'AI Workflows That Actually Save Time' — free for clients.",
      },
      {
        label: "Hiring",
        text: "We're growing — 3 open roles in engineering and customer success. Referrals welcome.",
      },
    ],
    cta: "Book a Strategy Call",
  },
];

const NewsletterTemplate = ({ data }: { data: (typeof newsletters)[0] }) => (
  <div
    style={{
      fontFamily: "'Georgia', serif",
      color: "#1a1a1a",
      background: "#ffffff",
    }}
  >
    {/* ── HERO: branding ── */}
    <div
      style={{
        background: `linear-gradient(135deg, ${data.accentColor} 0%, ${data.accentColor}cc 100%)`,
        padding: "36px 32px 28px",
        textAlign: "center",
      }}
    >
      <div
        style={{
          fontSize: "11px",
          letterSpacing: "3px",
          color: "rgba(255,255,255,0.55)",
          textTransform: "uppercase",
          fontFamily: "sans-serif",
          marginBottom: "12px",
        }}
      >
        {data.label} · Powered by Sendnews.ai
      </div>
      <div
        style={{
          fontSize: "34px",
          fontWeight: "bold",
          color: "#ffffff",
          letterSpacing: "-0.5px",
          lineHeight: "1.1",
        }}
      >
        {data.businessName}
      </div>
      <div
        style={{
          fontSize: "13px",
          color: "rgba(255,255,255,0.7)",
          marginTop: "6px",
          fontStyle: "italic",
        }}
      >
        {data.publication} — {data.tagline}
      </div>
      <div style={{ marginTop: "20px" }}>
        <span
          style={{
            display: "inline-block",
            background: "rgba(255,255,255,0.15)",
            border: "1px solid rgba(255,255,255,0.35)",
            color: "#ffffff",
            fontFamily: "sans-serif",
            fontSize: "12px",
            fontWeight: "600",
            padding: "8px 20px",
            borderRadius: "20px",
            letterSpacing: "0.3px",
          }}
        >
          🌐 {data.website}
        </span>
      </div>
      <div
        style={{
          marginTop: "8px",
          fontSize: "11px",
          color: "rgba(255,255,255,0.4)",
          fontFamily: "sans-serif",
        }}
      >
        {data.date}
      </div>
    </div>

    {/* ── INTRO: advisor note ── */}
    <div
      style={{ padding: "24px 32px 20px", borderBottom: "1px solid #e5e7eb" }}
    >
      <div style={{ display: "flex", alignItems: "flex-start", gap: "14px" }}>
        <div
          style={{
            width: "44px",
            height: "44px",
            borderRadius: "50%",
            background: data.accentColor,
            color: "#fff",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontSize: "14px",
            fontFamily: "sans-serif",
            fontWeight: "bold",
            flexShrink: 0,
          }}
        >
          {data.advisorInitials}
        </div>
        <div>
          <div
            style={{
              fontSize: "12px",
              fontFamily: "sans-serif",
              color: "#6b7280",
              marginBottom: "3px",
            }}
          >
            A note from{" "}
            <strong style={{ color: "#111827" }}>{data.advisorName}</strong>
          </div>
          <div
            style={{ fontSize: "14px", lineHeight: "1.7", color: "#374151" }}
          >
            {data.intro}
          </div>
        </div>
      </div>
    </div>

    {/* ── ARTICLES ── */}
    <div style={{ padding: "0 32px" }}>
      <div
        style={{
          padding: "16px 0 10px",
          display: "flex",
          alignItems: "center",
          gap: "10px",
        }}
      >
        <div
          style={{
            fontSize: "10px",
            fontFamily: "sans-serif",
            letterSpacing: "2px",
            textTransform: "uppercase",
            color: data.accentColor,
            fontWeight: "bold",
          }}
        >
          This Week In {data.label}
        </div>
        <div
          style={{
            flex: 1,
            height: "1px",
            background: `${data.accentColor}30`,
          }}
        />
      </div>
      {data.articles.map((article, i) => (
        <div
          key={i}
          style={{ borderBottom: "1px solid #f3f4f6", padding: "18px 0" }}
        >
          <div
            style={{
              display: "inline-block",
              background: data.accentColor,
              color: "#fff",
              fontSize: "9px",
              fontFamily: "sans-serif",
              letterSpacing: "2px",
              padding: "3px 8px",
              borderRadius: "3px",
              marginBottom: "9px",
              textTransform: "uppercase",
            }}
          >
            {article.tag}
          </div>
          <div
            style={{
              fontSize: "17px",
              fontWeight: "bold",
              lineHeight: "1.3",
              color: "#111827",
              marginBottom: "8px",
            }}
          >
            {article.headline}
          </div>
          <div
            style={{ fontSize: "13px", lineHeight: "1.75", color: "#4b5563" }}
          >
            {article.body}
          </div>
        </div>
      ))}
    </div>

    {/* ── TOP OF MIND + CTA ── */}
    <div
      style={{
        margin: "20px 32px 0",
        background: data.accentLight,
        borderRadius: "10px",
        padding: "18px 20px",
      }}
    >
      <div
        style={{
          fontSize: "10px",
          fontFamily: "sans-serif",
          letterSpacing: "2px",
          textTransform: "uppercase",
          color: data.accentColor,
          fontWeight: "bold",
          marginBottom: "12px",
        }}
      >
        Top of Mind This Week
      </div>
      {data.topOfMind.map((item, i) => (
        <div
          key={i}
          style={{
            display: "flex",
            gap: "10px",
            marginBottom: i < data.topOfMind.length - 1 ? "10px" : "0",
          }}
        >
          <div
            style={{
              width: "6px",
              height: "6px",
              borderRadius: "50%",
              background: data.accentColor,
              flexShrink: 0,
              marginTop: "6px",
            }}
          />
          <div
            style={{ fontSize: "13px", lineHeight: "1.6", color: "#374151" }}
          >
            <strong style={{ color: "#111827" }}>{item.label}:</strong>{" "}
            {item.text}
          </div>
        </div>
      ))}
    </div>

    <div
      style={{
        margin: "20px 32px 28px",
        background: data.accentColor,
        borderRadius: "10px",
        padding: "22px",
        textAlign: "center",
      }}
    >
      <div
        style={{
          color: "rgba(255,255,255,0.75)",
          fontSize: "13px",
          fontFamily: "sans-serif",
          marginBottom: "14px",
        }}
      >
        Ready to connect? I'm here to help.
      </div>
      <div
        style={{
          display: "inline-block",
          background: "#ffffff",
          color: data.accentColor,
          fontFamily: "sans-serif",
          fontWeight: "bold",
          fontSize: "14px",
          padding: "12px 30px",
          borderRadius: "6px",
        }}
      >
        {data.cta} →
      </div>
      <div
        style={{
          marginTop: "14px",
          fontSize: "12px",
          color: "rgba(255,255,255,0.5)",
          fontFamily: "sans-serif",
        }}
      >
        {data.advisorName} · {data.businessName}
      </div>
    </div>

    <div
      style={{
        background: "#f9fafb",
        borderTop: "1px solid #e5e7eb",
        padding: "14px 32px",
        textAlign: "center",
      }}
    >
      <div
        style={{ fontSize: "11px", color: "#9ca3af", fontFamily: "sans-serif" }}
      >
        Sent by Sendnews.ai on behalf of {data.sender} ·{" "}
        <span style={{ textDecoration: "underline" }}>Unsubscribe</span>
      </div>
    </div>
  </div>
);

const NewsletterPreview = () => {
  const [activeIndex, setActiveIndex] = useState(0);
  const safeIndex = Math.min(activeIndex, newsletters.length - 1);
  const active = newsletters[safeIndex];

  return (
    <section className="relative py-24 lg:py-32 bg-gradient-to-br from-[#1a1a2e] via-[#16213e] to-[#0f3460] overflow-hidden">
      <div className="absolute inset-0 opacity-10">
        <div
          className="absolute inset-0"
          style={{
            backgroundImage: `radial-gradient(circle at 2px 2px, rgba(255,255,255,0.15) 1px, transparent 0)`,
            backgroundSize: "40px 40px",
          }}
        />
      </div>

      <div className="relative z-10 max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <ScrollReveal className="text-center mb-10">
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-white mb-4">
            See What Your Clients Receive
          </h2>
          <p className="text-lg text-gray-300 max-w-2xl mx-auto">
            A beautifully branded newsletter — curated for your industry, sent
            automatically twice a week.
          </p>
        </ScrollReveal>

        <div className="flex flex-wrap justify-center gap-2 mb-8">
          {newsletters.map((n, i) => (
            <motion.button
              key={i}
              onClick={() => setActiveIndex(i)}
              className={`px-4 py-2 rounded-full text-sm font-medium transition-all duration-200 ${i === safeIndex ? "bg-white text-[#1a1a2e] shadow-lg" : "bg-white/10 text-white/70 hover:bg-white/20 hover:text-white"}`}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              data-testid={`button-newsletter-tab-${i}`}
            >
              {n.label}
            </motion.button>
          ))}
        </div>

        <ScrollReveal>
          <div
            className="rounded-2xl overflow-hidden shadow-2xl border border-white/10"
            data-testid="newsletter-mockup"
          >
            <div className="bg-[#2d2d2d] px-4 py-3 flex items-center gap-3">
              <div className="flex gap-1.5 shrink-0">
                <div className="w-3 h-3 rounded-full bg-[#ff5f57]" />
                <div className="w-3 h-3 rounded-full bg-[#febc2e]" />
                <div className="w-3 h-3 rounded-full bg-[#28c840]" />
              </div>
              <div className="flex-1 bg-[#3d3d3d] rounded-md px-3 py-1 text-xs text-gray-400 text-center truncate">
                📬 Inbox — {active.sender}
              </div>
            </div>

            <div className="bg-[#f6f6f6] px-5 py-4 border-b border-gray-200">
              <AnimatePresence mode="wait">
                <motion.div
                  key={safeIndex}
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  transition={{ duration: 0.2 }}
                >
                  <p
                    className="text-xs text-gray-400 mb-0.5 font-medium uppercase tracking-wide"
                    style={{ fontFamily: "sans-serif" }}
                  >
                    From
                  </p>
                  <p className="text-sm font-semibold text-gray-800 mb-2">
                    {active.sender} &lt;newsletter@sendnews.ai&gt;
                  </p>
                  <p
                    className="text-xs text-gray-400 mb-0.5 font-medium uppercase tracking-wide"
                    style={{ fontFamily: "sans-serif" }}
                  >
                    Subject
                  </p>
                  <p className="text-base font-bold text-[#1a1a2e]">
                    {active.subject}
                  </p>
                </motion.div>
              </AnimatePresence>
            </div>

            <div
              className="bg-white overflow-y-auto"
              style={{ maxHeight: "520px" }}
              data-testid={`newsletter-body-${safeIndex}`}
            >
              <AnimatePresence mode="wait">
                <motion.div
                  key={safeIndex}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.25 }}
                >
                  <NewsletterTemplate data={active} />
                </motion.div>
              </AnimatePresence>
            </div>
          </div>
          <p className="text-center text-gray-500 text-sm mt-5">
            Scroll inside the preview · Switch industries above
          </p>
        </ScrollReveal>
      </div>
    </section>
  );
};

const Features = () => {
  const features = [
    {
      icon: <Target className="w-6 h-6" />,
      title: "Tell us your niche",
      description:
        "Give us your website or industry keywords. Our AI builds your unique content profile.",
    },
    {
      icon: <Sparkles className="w-6 h-6" />,
      title: "AI Curates & Crafts",
      description:
        "We scan the web for the most relevant signals, summarizing and formatting them into your brand voice.",
    },
    {
      icon: <Send className="w-6 h-6" />,
      title: "Automatic Delivery",
      description:
        "Every week, your audience gets value. You get the credit. No manual work required.",
    },
  ];

  return (
    <section className="py-24 lg:py-32 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <ScrollReveal className="text-center mb-16">
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-[#1a1a2e] mb-4">
            How It Works
          </h2>
          <p className="text-lg text-gray-600 max-w-2xl mx-auto">
            Three simple steps to automate your industry newsletter and keep
            your clients informed.
          </p>
        </ScrollReveal>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {features.map((feature, index) => (
            <FeatureCard
              key={feature.title}
              icon={feature.icon}
              title={feature.title}
              description={feature.description}
              delay={index * 0.1}
            />
          ))}
        </div>
      </div>
    </section>
  );
};

const CtaImageCarousel = () => {
  const [index, setIndex] = useState(0);
  const images = [
    {
      src: "/images/cta-mortgage.webp",
      alt: "Free quote CTA with Explore your Options button",
    },
    {
      src: "/images/cta-listings.webp",
      alt: "View All Current Listings CTA button",
    },
    {
      src: "/images/cta-valuation.webp",
      alt: "Schedule Your Free Home Valuation CTA",
    },
    {
      src: "/images/cta-showing.webp",
      alt: "Schedule a Private Showing CTA button",
    },
  ];

  useEffect(() => {
    const timer = setInterval(
      () => setIndex((i) => (i + 1) % images.length),
      4000,
    );
    return () => clearInterval(timer);
  }, []);

  return (
    <div className="relative">
      <AnimatePresence mode="wait">
        <motion.div
          key={index}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -20 }}
          transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
          className="rounded-2xl overflow-hidden shadow-xl border border-gray-200"
        >
          <img
            src={images[index].src}
            alt={images[index].alt}
            className="w-full h-auto block"
            loading="lazy"
            decoding="async"
          />
        </motion.div>
      </AnimatePresence>
      <div className="flex justify-center gap-2 mt-4">
        {images.map((_, i) => (
          <button
            key={i}
            onClick={() => setIndex(i)}
            className={`w-2 h-2 rounded-full transition-all duration-300 ${
              i === index ? "bg-[#2563eb] w-6" : "bg-gray-300 hover:bg-gray-400"
            }`}
          />
        ))}
      </div>
    </div>
  );
};

const CustomCTA = () => (
  <section className="py-24 lg:py-32 bg-gray-50 overflow-hidden">
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <ScrollReveal className="text-center mb-16">
        <span className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#2563eb]/10 text-[#2563eb] text-sm font-semibold mb-6">
          <Target className="w-4 h-4" />
          Drive Real Action
        </span>
        <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-[#1a1a2e] mb-4">
          Your newsletter.{" "}
          <span className="shimmer-text">Your call-to-action.</span>
        </h2>
        <p className="text-lg text-gray-600 max-w-2xl mx-auto">
          Every newsletter includes custom buttons that link directly to your
          booking page, quote forms, reviews, or any resource you want — turning
          readers into customers.
        </p>
      </ScrollReveal>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
        {/* Left side - rotating images */}
        <ScrollReveal delay={0.1}>
          <CtaImageCarousel />
        </ScrollReveal>

        {/* Right side - feature list */}
        <ScrollReveal delay={0.2}>
          <div className="space-y-8">
            <h3 className="text-2xl font-bold text-[#1a1a2e]">
              Turn every newsletter into a conversion machine
            </h3>
            <div className="space-y-6">
              {[
                {
                  title: "Book appointments directly",
                  desc: "Link to your calendar, booking page, or scheduling tool. Clients book while they're engaged.",
                },
                {
                  title: "Drive traffic to your website",
                  desc: "Feature your services, products, or landing pages with branded buttons that match your style.",
                },
                {
                  title: "Collect reviews & referrals",
                  desc: "Add links to your Google reviews, testimonials page, or referral program to grow organically.",
                },
                {
                  title: "Promote special offers",
                  desc: "Highlight seasonal deals, new services, or exclusive content that drives immediate action.",
                },
                {
                  title: "Capture warm leads instantly",
                  desc: "Include a lead gen CTA so interested readers can submit their info right when they're engaged — turning warm prospects into real opportunities.",
                },
              ].map((item, i) => (
                <motion.div
                  key={i}
                  className="flex gap-4 items-start group"
                  initial={{ opacity: 0, x: 20 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: i * 0.1, duration: 0.5 }}
                >
                  <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-[#2563eb] to-[#0ea5e9] flex items-center justify-center shrink-0 mt-0.5">
                    <Check className="w-4 h-4 text-white" />
                  </div>
                  <div>
                    <h4 className="font-semibold text-[#1a1a2e] mb-1 group-hover:text-[#2563eb] transition-colors">
                      {item.title}
                    </h4>
                    <p className="text-gray-600 text-sm leading-relaxed">
                      {item.desc}
                    </p>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
        </ScrollReveal>
      </div>
    </div>
  </section>
);

const ValueProposition = () => (
  <section className="relative py-24 lg:py-32 overflow-hidden bg-gradient-to-br from-[#1a1a2e] via-[#16213e] to-[#0f3460]">
    <div className="absolute inset-0 opacity-10">
      <div
        className="absolute inset-0"
        style={{
          backgroundImage: `radial-gradient(circle at 2px 2px, rgba(255,255,255,0.1) 1px, transparent 0)`,
          backgroundSize: "50px 50px",
        }}
      />
    </div>

    <FloatingOrb
      className="top-10 right-10"
      color="rgba(233, 69, 96, 0.08)"
      size={250}
      delay={0}
      duration={10}
    />
    <FloatingOrb
      className="bottom-10 left-10"
      color="rgba(83, 52, 131, 0.08)"
      size={200}
      delay={2}
      duration={8}
    />

    <div className="relative z-10 max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
      <ScrollReveal>
        <div className="text-center space-y-8">
          <motion.div
            className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#2563eb]/15 text-[#2563eb] text-sm font-semibold"
            initial={{ opacity: 0, scale: 0.9 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
          >
            <Sparkles className="w-4 h-4" />
            The Problem We Solve
          </motion.div>

          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-white leading-tight">
            Your clients forget about you{" "}
            <span className="shimmer-text">
              the moment they walk out the door.
            </span>
          </h2>

          <p className="text-lg sm:text-xl text-gray-300 max-w-3xl mx-auto leading-relaxed">
            Most businesses never follow up. No touchpoints, no value, no reason
            for clients to come back. Meanwhile, your competitors are one Google
            search away.
          </p>

          <div className="w-16 h-px bg-gradient-to-r from-transparent via-[#2563eb] to-transparent mx-auto" />

          <p className="text-xl sm:text-2xl text-white font-semibold leading-relaxed max-w-3xl mx-auto">
            When you consistently deliver the insights your clients need, you
            don't just get their attention —{" "}
            <span className="text-[#2563eb]">you earn their trust.</span>
          </p>

          <p className="text-lg text-gray-300 max-w-2xl mx-auto leading-relaxed">
            Keep your firm's name front and center, week after week, without
            lifting a finger. A branded newsletter that positions you as the
            expert — delivered automatically.
          </p>

          <div className="grid grid-cols-2 gap-6 pt-8 max-w-2xl mx-auto">
            {[
              { value: "0", label: "Hours of writing per week" },
              { value: "0", label: "Time spent on delivery" },
              {
                value: "↑",
                label:
                  "Open rates grow with every send — building trust over time",
              },
              {
                value: "2x",
                label: "Newsletters delivered per week, every week",
              },
            ].map((stat, i) => (
              <motion.div
                key={i}
                className="p-6 rounded-2xl bg-white/5 border border-white/10 backdrop-blur-sm"
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{
                  delay: i * 0.15,
                  duration: 0.6,
                  ease: [0.22, 1, 0.36, 1],
                }}
                whileHover={{
                  scale: 1.05,
                  borderColor: "rgba(233, 69, 96, 0.3)",
                }}
              >
                <div className="text-3xl sm:text-4xl font-extrabold text-[#2563eb] mb-2">
                  {stat.value}
                </div>
                <div className="text-sm text-gray-400 font-medium">
                  {stat.label}
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </ScrollReveal>
    </div>
  </section>
);

// ─── Inline Pricing Section ────────────────────────────────────────────────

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

function PricingArticleCard({
  image,
  tag,
  title,
  hook,
}: {
  image: string;
  tag: string;
  title: string;
  hook: string;
}) {
  return (
    <div className="flex gap-2.5 items-start pb-2 border-b border-gray-100 last:border-0 last:pb-0">
      <img
        src={image}
        alt={title}
        className="w-12 h-10 object-cover rounded-md shrink-0"
      />
      <div className="min-w-0">
        <span className="inline-block text-[7px] font-bold uppercase tracking-widest text-[#1a3a5c] bg-[#e8f0fe] px-1.5 py-0.5 rounded mb-0.5">
          {tag}
        </span>
        <p className="font-semibold text-gray-800 text-[10px] leading-snug mb-0.5">
          {title}
        </p>
        <p className="text-gray-500 text-[9px] leading-snug line-clamp-1">
          {hook}
        </p>
        <span className="text-[#1a3a5c] text-[9px] font-bold mt-0.5 block">
          Read more →
        </span>
      </div>
    </div>
  );
}

function PricingNewsletterPreview({ activeTier }: { activeTier: number }) {
  function show(minTier: number) {
    return activeTier >= minTier;
  }
  const collapse = "overflow-hidden";
  const tr = { transition: "max-height 0.45s ease, opacity 0.45s ease" };
  return (
    <div className="w-full max-w-[400px] mx-auto rounded-2xl overflow-hidden border border-gray-200 shadow-lg bg-white text-sm select-none">
      {/* Email client chrome */}
      <div className="bg-gray-100 border-b border-gray-200 px-4 py-2.5 flex items-center gap-3">
        <div className="flex gap-1.5 shrink-0">
          <div className="w-2.5 h-2.5 rounded-full bg-red-400" />
          <div className="w-2.5 h-2.5 rounded-full bg-yellow-400" />
          <div className="w-2.5 h-2.5 rounded-full bg-green-400" />
        </div>
        <div className="flex-1 bg-white rounded px-2.5 py-1 text-[10px] text-gray-400 border border-gray-200 truncate">
          📬 Inbox — The OC Property Report
        </div>
      </div>

      {/* Newsletter hero banner — agent focused */}
      <div style={{ background: "linear-gradient(160deg, #1a3a5c 0%, #0f2744 100%)", padding: "14px 16px 14px", display: "flex", alignItems: "center", gap: "14px" }}>
        {/* Agent avatar (initials placeholder) */}
        <div style={{ position: "relative", flexShrink: 0 }}>
          <div style={{ width: "58px", height: "58px", borderRadius: "50%", background: "rgba(255,255,255,0.15)", border: "2.5px solid rgba(255,255,255,0.85)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "18px", fontWeight: "800", color: "#ffffff", fontFamily: "sans-serif" }}>JD</div>
          <div style={{ position: "absolute", bottom: "1px", right: "1px", width: "12px", height: "12px", background: "#22c55e", borderRadius: "50%", border: "2px solid #0f2744" }} />
        </div>
        {/* Agent info */}
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ fontSize: "8px", letterSpacing: "2px", color: "rgba(255,255,255,0.4)", textTransform: "uppercase", fontFamily: "sans-serif", marginBottom: "3px" }}>Example Realty Co. · CA</div>
          <div style={{ fontSize: "15px", fontWeight: "800", color: "#ffffff", letterSpacing: "-0.2px", lineHeight: "1.1" }}>Jane Doe</div>
          <div style={{ fontSize: "10px", color: "rgba(255,255,255,0.55)", marginTop: "2px" }}>Realtor®</div>
          <div style={{ marginTop: "7px", display: "flex", gap: "5px", flexWrap: "wrap" }}>
            <div style={{ background: "rgba(255,255,255,0.1)", border: "1px solid rgba(255,255,255,0.2)", color: "rgba(255,255,255,0.75)", fontFamily: "sans-serif", fontSize: "8px", fontWeight: "600", padding: "3px 8px", borderRadius: "20px" }}>📞 (555) 555-0100</div>
            <div style={{ background: "rgba(255,255,255,0.1)", border: "1px solid rgba(255,255,255,0.2)", color: "rgba(255,255,255,0.75)", fontFamily: "sans-serif", fontSize: "8px", fontWeight: "600", padding: "3px 8px", borderRadius: "20px" }}>🌐 examplerealty.com</div>
          </div>
        </div>
      </div>

      {/* Custom intro — Tier 3+ */}
      <div className={collapse} style={{ maxHeight: show(3) ? "120px" : "0px", opacity: show(3) ? 1 : 0, ...tr }}>
        <div className="px-3 pt-2.5 pb-1">
          <div className="flex gap-2 items-start">
            <div className="w-7 h-7 rounded-full bg-[#1a3a5c] flex items-center justify-center font-bold text-white text-[9px] shrink-0 mt-0.5">JD</div>
            <div className="bg-blue-50 border border-blue-100 rounded-xl rounded-tl-none px-2.5 py-2">
              <p className="text-[9px] text-gray-400 mb-0.5">A note from <strong className="text-gray-600">Jane Doe, Realtor®</strong></p>
              <p className="text-[10px] text-gray-700 leading-snug">Happy Monday! Spring is here and OC inventory is up. Well-priced homes are moving fast — here's your weekly snapshot.</p>
            </div>
          </div>
        </div>
      </div>

      {/* Articles */}
      <div className="px-3 pt-2.5 pb-2 space-y-2">
        <div className="text-[8px] font-bold uppercase tracking-widest text-[#1a3a5c]">
          This Week In Real Estate
        </div>
        <PricingArticleCard
          image="https://images.unsplash.com/photo-1568605114967-8130f3a36994?w=400&q=80"
          tag="Market Update"
          title="Spring Listings Surge 18% — But Buyers Are Moving Fast"
          hook="Well-priced homes in OC are going under contract in under 14 days. Sellers: pricing strategy matters more than ever."
        />
        <PricingArticleCard
          image="https://images.unsplash.com/photo-1560518883-ce09059eeffa?w=400&q=80"
          tag="Buyer Tips"
          title="30-Year Fixed Stabilizes at 6.4% — A Window of Opportunity"
          hook="Rates have held steady for 3 weeks. Buyers who act now can lock in before the next Fed decision."
        />
      </div>

      {/* CTA Buttons — Tier 2+ */}
      <div className={collapse} style={{ maxHeight: show(2) ? "120px" : "0px", opacity: show(2) ? 1 : 0, ...tr }}>
        <div className="px-3 pb-2">
          <div style={{ background: "linear-gradient(135deg, #1a3a5c, #0f2744)", borderRadius: "8px", padding: "10px 12px" }}>
            <p style={{ color: "rgba(255,255,255,0.75)", fontSize: "9px", marginBottom: "7px", fontFamily: "sans-serif", textAlign: "center" }}>Thinking of buying or selling this spring?</p>
            <div style={{ display: "flex", gap: "6px" }}>
              <a href="https://calendly.com/admin-sendnews/30min" target="_blank" rel="noopener noreferrer" style={{ flex: 1, display: "block", background: "#ffffff", color: "#1a3a5c", fontFamily: "sans-serif", fontWeight: "700", fontSize: "9px", padding: "6px 4px", borderRadius: "5px", textDecoration: "none", textAlign: "center" }}>🏡 Free Home Valuation →</a>
              <a href="https://calendly.com/admin-sendnews/30min" target="_blank" rel="noopener noreferrer" style={{ flex: 1, display: "block", border: "1px solid rgba(255,255,255,0.3)", color: "#ffffff", fontFamily: "sans-serif", fontWeight: "600", fontSize: "9px", padding: "6px 4px", borderRadius: "5px", textDecoration: "none", textAlign: "center" }}>View Listings</a>
            </div>
          </div>
        </div>
      </div>

      {/* Lead Form — Tier 4 */}
      <div
        className={collapse}
        style={{
          maxHeight: show(4) ? "140px" : "0px",
          opacity: show(4) ? 1 : 0,
          ...tr,
        }}
      >
        <div className="px-3 pb-3">
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-2.5 space-y-1.5">
            <p className="text-[#1a3a5c] font-bold text-[10px]">Thinking about making a move?</p>
            <div className="space-y-1">
              <div className="bg-white border border-gray-200 rounded px-2.5 py-1.5 text-gray-400 text-[9px]">Your name</div>
              <div className="bg-white border border-gray-200 rounded px-2.5 py-1.5 text-gray-400 text-[9px]">Your email or phone</div>
              <div className="w-full bg-[#1a3a5c] text-white text-[9px] font-bold py-1.5 rounded text-center">Send Me My Market Report →</div>
            </div>
          </div>
        </div>
      </div>

      {/* Footer */}
      <div className="px-4 py-2.5 border-t border-gray-100 bg-gray-50 text-center text-[9px] text-gray-400">
        Jane Doe · Example Realty Co. · Orange County, CA
        <br />
        <span className="underline cursor-pointer">Unsubscribe</span> · Sent via
        Sendnews.ai
      </div>
    </div>
  );
}

function PricingRemovedTag({
  label,
  visible,
}: {
  label: string;
  visible: boolean;
}) {
  return (
    <div
      className="overflow-hidden"
      style={{
        maxHeight: visible ? "40px" : "0px",
        opacity: visible ? 1 : 0,
        transition: "max-height 0.4s ease, opacity 0.4s ease",
      }}
    >
      <div className="flex items-center gap-2 py-1.5">
        <div className="h-px flex-1 bg-gray-200" />
        <span className="text-gray-400 text-[10px] font-semibold uppercase tracking-widest line-through">
          {label} not included
        </span>
        <div className="h-px flex-1 bg-gray-200" />
      </div>
    </div>
  );
}

function MobilePricingGrid() {
  const scrollRef = useRef<HTMLDivElement>(null);
  const rafRef = useRef<number | null>(null);
  const [activeIndex, setActiveIndex] = useState(0); // TIERS[0] = Tier 4

  const onScroll = () => {
    if (rafRef.current) return;
    rafRef.current = requestAnimationFrame(() => {
      rafRef.current = null;
      const el = scrollRef.current;
      if (!el) return;
      const center = el.getBoundingClientRect().left + el.offsetWidth / 2;
      const slides = Array.from(el.querySelectorAll("[data-slide]")) as HTMLElement[];
      let closest = 0;
      let minDist = Infinity;
      slides.forEach((slide, i) => {
        const rect = slide.getBoundingClientRect();
        const dist = Math.abs(rect.left + rect.width / 2 - center);
        if (dist < minDist) { minDist = dist; closest = i; }
      });
      setActiveIndex(closest);
    });
  };

  useEffect(() => () => { if (rafRef.current) cancelAnimationFrame(rafRef.current); }, []);

  return (
    <div style={{ overflowX: "clip" }} className="pb-10">
      <p className="text-center text-xs text-gray-400 mb-4 uppercase tracking-widest font-semibold px-4">
        ← swipe to compare tiers →
      </p>

      {/* Snap carousel */}
      <div
        ref={scrollRef}
        onScroll={onScroll}
        className="flex"
        style={{
          overflowX: "auto",
          scrollSnapType: "x mandatory",
          WebkitOverflowScrolling: "touch",
          scrollbarWidth: "none",
          msOverflowStyle: "none",
        }}
      >
        {TIERS.map((tier, i) => (
          <div
            key={tier.id}
            data-slide={tier.id}
            style={{
              scrollSnapAlign: "center",
              flexShrink: 0,
              width: "85vw",
              marginLeft: i === 0 ? "7.5vw" : "4vw",
              marginRight: i === TIERS.length - 1 ? "7.5vw" : 0,
            }}
          >
            <div
              className="rounded-2xl border-2 overflow-hidden bg-white"
              style={{
                borderColor: tier.id === 4 ? "#2563eb" : "#e5e7eb",
                boxShadow: tier.id === 4 ? "0 8px 40px rgba(37,99,235,0.15)" : "0 2px 12px rgba(0,0,0,0.06)",
              }}
            >
              {/* Tier header */}
              <div className="px-4 pt-4 pb-3 border-b border-gray-100">
                <div className="flex items-center justify-between">
                  <div>
                    <div className="flex items-center gap-2 mb-0.5">
                      <span className="text-[10px] font-bold uppercase tracking-widest" style={{ color: tier.accent }}>
                        Tier {tier.id}
                      </span>
                      {tier.badge && (
                        <span className="bg-[#2563eb]/10 text-[#2563eb] text-[9px] font-bold uppercase tracking-wide px-2 py-0.5 rounded-full border border-[#2563eb]/20">
                          {tier.badge}
                        </span>
                      )}
                    </div>
                    <h3 className="text-base font-bold text-[#1a1a2e] leading-snug">{tier.name}</h3>
                    <p className="text-gray-500 text-xs mt-0.5">{tier.tagline}</p>
                  </div>
                  <div
                    className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0 font-black text-sm"
                    style={{ backgroundColor: tier.accent + "15", color: tier.accent }}
                  >
                    {tier.id}
                  </div>
                </div>
              </div>

              {/* Full newsletter preview */}
              <div className="px-3 pt-3 pb-2">
                <div style={{ zoom: 0.58, transformOrigin: "top center" }}>
                  <PricingNewsletterPreview activeTier={tier.id} />
                </div>
              </div>

              {/* Features */}
              <div className="px-4 pb-4">
                <ul className="space-y-2 mb-4">
                  {tier.features.map((f) => (
                    <li key={f} className="flex items-start gap-2">
                      <div className="w-4 h-4 rounded-full flex items-center justify-center shrink-0 mt-0.5" style={{ backgroundColor: tier.accent + "20" }}>
                        <Check className="w-2.5 h-2.5" style={{ color: tier.accent }} strokeWidth={3} />
                      </div>
                      <span className="text-gray-600 text-xs leading-relaxed">{f}</span>
                    </li>
                  ))}
                </ul>
                <a
                  href="https://calendly.com/admin-sendnews/30min"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-center gap-2 font-semibold py-2.5 rounded-xl text-xs w-full"
                  style={{ backgroundColor: tier.accent, color: "#fff" }}
                >
                  {tier.id === 4 ? "Get Started — Best Value" : `Start with ${tier.name}`}
                  <ArrowRight className="w-3.5 h-3.5" />
                </a>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Dot indicators */}
      <div className="flex justify-center items-center gap-2 mt-4">
        {TIERS.map((tier, i) => (
          <button
            key={tier.id}
            onClick={() => {
              const el = scrollRef.current;
              if (!el) return;
              const slides = Array.from(el.querySelectorAll("[data-slide]")) as HTMLElement[];
              if (slides[i]) slides[i].scrollIntoView({ behavior: "smooth", block: "nearest", inline: "center" });
              setActiveIndex(i);
            }}
            className="rounded-full transition-all duration-300"
            style={{
              width: activeIndex === i ? "20px" : "7px",
              height: "7px",
              backgroundColor: activeIndex === i ? TIERS[i].accent : "#d1d5db",
            }}
          />
        ))}
      </div>
    </div>
  );
}

const PricingTiers = () => {
  const [activeTier, setActiveTier] = useState(4);
  const tierRefs = useRef<(HTMLDivElement | null)[]>([]);
  const rafRef = useRef<number | null>(null);

  useEffect(() => {
    const onScroll = () => {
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
    <section className="bg-white py-20">
      <div className="max-w-6xl mx-auto px-6">
        <ScrollReveal className="text-center mb-14">
          <span className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#2563eb]/10 text-[#2563eb] text-sm font-semibold mb-6">
            Plans & Pricing
          </span>
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-[#1a1a2e] mb-4">
            Choose your level of impact
          </h2>
          <p className="text-gray-600 text-lg max-w-xl mx-auto">
            Scroll through the tiers. Watch the newsletter update in real time
            to show exactly what each plan includes.
          </p>
        </ScrollReveal>

        {/* Mobile: snap carousel */}
        <div className="lg:hidden">
          <MobilePricingGrid />
        </div>

        {/* Desktop: sticky scroll layout */}
        <div className="hidden lg:flex flex-row gap-16 items-start">
          <div className="lg:w-1/2 lg:sticky lg:top-28">
            <div className="mb-4 flex items-center justify-between">
              <span className="text-xs text-gray-400 uppercase tracking-widest font-semibold">
                Live Preview
              </span>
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
            </div>
            <div style={{ zoom: 0.72, transformOrigin: "top center" }}>
              <PricingNewsletterPreview activeTier={activeTier} />
            </div>
            <div className="mt-4 space-y-1">
              <PricingRemovedTag label="Lead Engine" visible={activeTier < 4} />
              <PricingRemovedTag
                label="Brand Voice & Custom Copy"
                visible={activeTier < 3}
              />
              <PricingRemovedTag
                label="Custom CTAs & Links"
                visible={activeTier < 2}
              />
            </div>
          </div>

          <div className="lg:w-1/2 space-y-6">
            {TIERS.map((tier, index) => {
              const isActive = activeTier === tier.id;
              return (
                <div
                  key={tier.id}
                  ref={(el) => {
                    tierRefs.current[index] = el;
                  }}
                  className="min-h-[75vh] flex items-center"
                >
                  <div
                    className="w-full rounded-2xl border p-8 cursor-pointer transition-shadow duration-300"
                    style={{
                      borderColor: isActive ? tier.accent : "#e5e7eb",
                      backgroundColor: isActive
                        ? tier.accent + "08"
                        : "#ffffff",
                      boxShadow: isActive
                        ? `0 8px 40px ${tier.accent}18`
                        : "0 1px 4px rgba(0,0,0,0.06)",
                    }}
                    onClick={() => setActiveTier(tier.id)}
                    data-testid={`card-tier-${tier.id}`}
                  >
                    <div className="flex items-start justify-between mb-6 gap-3">
                      <div>
                        <div className="flex items-center gap-2 mb-1">
                          <span
                            className="text-xs font-bold uppercase tracking-widest"
                            style={{ color: tier.accent }}
                          >
                            Tier {tier.id}
                          </span>
                          {tier.badge && (
                            <span className="bg-[#2563eb]/10 text-[#2563eb] text-[10px] font-bold uppercase tracking-wide px-2 py-0.5 rounded-full border border-[#2563eb]/20">
                              {tier.badge}
                            </span>
                          )}
                        </div>
                        <h3 className="text-2xl font-bold text-[#1a1a2e]">
                          {tier.name}
                        </h3>
                        <p className="text-gray-500 text-sm mt-1">
                          {tier.tagline}
                        </p>
                      </div>
                      <div
                        className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0 font-black text-base"
                        style={{
                          backgroundColor: tier.accent + "15",
                          color: tier.accent,
                        }}
                      >
                        {tier.id}
                      </div>
                    </div>
                    <ul className="space-y-3 mb-8">
                      {tier.features.map((f) => (
                        <li key={f} className="flex items-start gap-3">
                          <div
                            className="w-5 h-5 rounded-full flex items-center justify-center shrink-0 mt-0.5"
                            style={{ backgroundColor: tier.accent + "15" }}
                          >
                            <Check
                              className="w-3 h-3"
                              style={{ color: tier.accent }}
                              strokeWidth={3}
                            />
                          </div>
                          <span className="text-gray-600 text-sm leading-relaxed">
                            {f}
                          </span>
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
                      {tier.id === 4
                        ? "Get Started — Best Value"
                        : `Start with ${tier.name}`}
                      <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform duration-200" />
                    </a>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
};

const InquiryForm = ({
  formRef,
}: {
  formRef: React.RefObject<HTMLDivElement>;
}) => {
  const { toast } = useToast();
  const form = useForm<InsertDemoRequest>({
    resolver: zodResolver(insertDemoRequestSchema),
    defaultValues: {
      name: "",
      email: "",
      industry: "",
      businessName: "",
      location: "",
      targetAudience: "",
    },
  });

  const mutation = useMutation({
    mutationFn: (data: InsertDemoRequest) =>
      apiRequest(
        api.demoRequests.create.method,
        api.demoRequests.create.path,
        data,
      ),
    onSuccess: () => {
      toast({
        title: "Success!",
        description:
          "We're generating your sample newsletter. Keep an eye on your inbox.",
      });
      form.reset();
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description:
          error.message || "Failed to send request. Please try again.",
        variant: "destructive",
      });
    },
  });

  const isSubmitted = mutation.isSuccess;

  return (
    <section
      className="py-24 lg:py-32 bg-gradient-to-b from-gray-50 to-white"
      ref={formRef}
    >
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
        <ScrollReveal>
          <motion.div
            className="bg-white rounded-3xl shadow-xl p-8 sm:p-12"
            initial={{ opacity: 0, scale: 0.95 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
          >
            <div className="text-center mb-10">
              <h2 className="text-3xl sm:text-4xl font-bold text-[#1a1a2e] mb-3">
                Inquire for an example
              </h2>
              <p className="text-gray-600">
                Tell us a little about your business and we'll send over a
                custom demo.
              </p>
            </div>

            <Form {...form}>
              <form
                onSubmit={form.handleSubmit((data) => mutation.mutate(data))}
                className="space-y-6"
              >
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                  <FormField
                    control={form.control}
                    name="name"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-gray-700 font-medium">
                          Name
                        </FormLabel>
                        <FormControl>
                          <Input
                            placeholder="Jane Smith"
                            className="h-12 rounded-xl border-gray-200 focus:border-[#2563eb] focus:ring-[#2563eb]/20 transition-all duration-200"
                            data-testid="input-name"
                            {...field}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="email"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-gray-700 font-medium">
                          Email
                        </FormLabel>
                        <FormControl>
                          <Input
                            type="email"
                            placeholder="jane@ocrealty.com"
                            className="h-12 rounded-xl border-gray-200 focus:border-[#2563eb] focus:ring-[#2563eb]/20 transition-all duration-200"
                            data-testid="input-email"
                            {...field}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                  <FormField
                    control={form.control}
                    name="businessName"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-gray-700 font-medium">
                          Business name
                        </FormLabel>
                        <FormControl>
                          <Input
                            placeholder="OC Coastal Realty"
                            className="h-12 rounded-xl border-gray-200 focus:border-[#2563eb] focus:ring-[#2563eb]/20 transition-all duration-200"
                            data-testid="input-business"
                            {...field}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="industry"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-gray-700 font-medium">
                          Industry
                        </FormLabel>
                        <FormControl>
                          <select
                            className="w-full h-12 rounded-xl border border-gray-200 px-3 text-sm text-gray-800 focus:outline-none focus:border-[#2563eb] focus:ring-2 focus:ring-[#2563eb]/20 transition-all duration-200 bg-white"
                            data-testid="input-industry"
                            {...field}
                          >
                            <option value="">Select your industry</option>
                            {[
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
                            ].map((i) => (
                              <option key={i} value={i}>{i}</option>
                            ))}
                          </select>
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>


                <motion.div
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                >
                  <Button
                    type="submit"
                    size="lg"
                    className={`w-full h-14 text-lg font-semibold rounded-xl transition-all duration-300 ${
                      isSubmitted
                        ? "bg-green-500 hover:bg-green-600"
                        : "bg-[#1a1a2e] hover:bg-[#16213e]"
                    }`}
                    disabled={mutation.isPending || isSubmitted}
                    data-testid="button-submit"
                  >
                    {mutation.isPending ? (
                      <>
                        <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                        Sending...
                      </>
                    ) : isSubmitted ? (
                      <>
                        <Check className="w-5 h-5 mr-2" />
                        Request Sent!
                      </>
                    ) : (
                      <>
                        <Send className="w-5 h-5 mr-2" />
                        Send Me a Sample Newsletter
                      </>
                    )}
                  </Button>
                </motion.div>

                <p
                  className="text-center text-sm text-gray-500"
                  data-testid="text-no-spam"
                >
                  No spam. We only send requested demos.
                </p>
              </form>
            </Form>
          </motion.div>
        </ScrollReveal>
      </div>
    </section>
  );
};

const Footer = () => (
  <footer className="py-12 bg-[#1a1a2e]">
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <ScrollReveal>
        <div className="flex flex-col items-center text-center">
          <p className="text-gray-400 mb-4">Sendnews.ai | Irvine, CA</p>

          <p className="text-gray-500 text-sm">
            © {new Date().getFullYear()} Sendnews.ai. All rights reserved.
          </p>
        </div>
      </ScrollReveal>
    </div>
  </footer>
);

// --- Main Page ---

export default function Home() {
  const formRef = useRef<HTMLDivElement>(null);

  const scrollToForm = () => {
    formRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <div className="min-h-screen bg-white">
      <Navbar />
      <main>
        <Hero onCtaClick={scrollToForm} />
        <PricingTiers />
        <InquiryForm formRef={formRef} />
      </main>
      <Footer />
    </div>
  );
}
