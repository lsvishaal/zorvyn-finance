"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import gsap from "gsap";
import { LenisProvider } from "@/components/animations/LenisProvider";
import { ArrowRight, ExternalLink, Lock, TrendingUp, Zap } from "lucide-react";

const features = [
  {
    icon: Lock,
    title: "Role-Based Access Control",
    description:
      "Three distinct roles — viewer, analyst, and admin — with declarative FastAPI Depends() gates on every endpoint. No endpoint is left unprotected.",
    accent: "text-emerald-400",
    iconBg: "bg-emerald-500/10",
    glow: "rgba(16,185,129,0.08)",
    border: "border-emerald-900/40",
    num: "01",
  },
  {
    icon: TrendingUp,
    title: "Real-Time Analytics",
    description:
      "Monthly income/expense trends, category breakdowns, and portfolio summaries — all computed with raw SQL aggregations directly in the database.",
    accent: "text-blue-400",
    iconBg: "bg-blue-500/10",
    glow: "rgba(59,130,246,0.08)",
    border: "border-blue-900/40",
    num: "02",
  },
  {
    icon: Zap,
    title: "Transaction Management",
    description:
      "Full CRUD with role-scoped mutations. Analysts manage their own records; admins have full control. Ownership enforced atomically at the query level.",
    accent: "text-violet-400",
    iconBg: "bg-violet-500/10",
    glow: "rgba(139,92,246,0.08)",
    border: "border-violet-900/40",
    num: "03",
  },
];

const techStack = [
  { name: "FastAPI", tag: "backend" },
  { name: "SQLite + WAL", tag: "database" },
  { name: "JWT + RBAC", tag: "security" },
  { name: "Next.js 14", tag: "frontend" },
  { name: "Tailwind CSS", tag: "styling" },
  { name: "Framer Motion", tag: "animation" },
  { name: "Recharts", tag: "data viz" },
  { name: "pytest", tag: "25 tests" },
];

const stats = [
  { value: "25", label: "tests passing" },
  { value: "3", label: "access roles" },
  { value: "4", label: "API modules" },
  { value: "0", label: "prod dependencies" },
];

const mockCards = [
  { label: "Total Income", value: "₹2.4L", color: "text-emerald-400", border: "border-t-emerald-500/50" },
  { label: "Expenses",     value: "₹1.8L", color: "text-rose-400",    border: "border-t-rose-500/50" },
  { label: "Net Balance",  value: "₹60K",  color: "text-emerald-400", border: "border-t-emerald-500/50" },
  { label: "Records",      value: "75",    color: "text-blue-400",    border: "border-t-blue-500/50" },
];

const chartBars = [30, 65, 40, 80, 55, 90, 50, 85, 60, 75, 88, 72];

const TITLE = "Finance OS";

export default function LandingPage() {
  const heroRef = useRef<HTMLDivElement>(null);
  const featuresRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const { ScrollTrigger } = require("gsap/ScrollTrigger") as {
      ScrollTrigger: typeof import("gsap/ScrollTrigger").ScrollTrigger;
    };
    gsap.registerPlugin(ScrollTrigger);

    // FOUC fix: use fromTo so GSAP owns both start and end states.
    // The CSS class [&_.hero-char]:opacity-0 hides chars from first paint.
    // fromTo overrides that with its own inline styles, no flash.
    const chars = heroRef.current?.querySelectorAll(".hero-char");
    if (chars?.length) {
      gsap.fromTo(
        chars,
        { y: 60, opacity: 0, rotateX: -20 },
        { y: 0, opacity: 1, rotateX: 0, stagger: 0.045, duration: 0.9, ease: "power4.out", delay: 0.1 }
      );
    }

    const cards = featuresRef.current?.querySelectorAll(".feature-card");
    if (cards?.length) {
      cards.forEach((card) => {
        gsap.from(card, {
          scrollTrigger: {
            trigger: card,
            start: "top 88%",
            end: "top 30%",
            scrub: 1,
          },
          y: 48,
          opacity: 0,
          scale: 0.97,
        });
      });
    }

    return () => {
      ScrollTrigger.getAll().forEach((t: { kill: () => void }) => t.kill());
    };
  }, []);

  return (
    <LenisProvider>
      <main className="bg-zinc-950 text-white">

        {/* ── Hero ─────────────────────────────────────────────────────────── */}
        <section className="relative flex min-h-screen flex-col overflow-hidden px-6">

          {/* Layered background glows */}
          <div
            className="pointer-events-none absolute inset-0"
            style={{
              background:
                "radial-gradient(ellipse 110% 65% at 50% -5%, rgba(16,185,129,0.14) 0%, transparent 62%)",
            }}
          />
          <div
            className="pointer-events-none absolute inset-0"
            style={{
              background:
                "radial-gradient(ellipse 50% 40% at 80% 85%, rgba(59,130,246,0.06) 0%, transparent 60%)",
            }}
          />
          {/* Subtle grid */}
          <div
            className="pointer-events-none absolute inset-0 opacity-[0.022]"
            style={{
              backgroundImage:
                "linear-gradient(rgba(255,255,255,0.8) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.8) 1px, transparent 1px)",
              backgroundSize: "64px 64px",
            }}
          />

          {/* ── Minimal top bar (not sticky) ─────────────────────────────── */}
          <div className="relative z-10 mx-auto w-full max-w-5xl flex-shrink-0 flex items-center justify-between pt-8">
            <div className="flex items-center gap-2">
              <div className="flex h-7 w-7 items-center justify-center rounded-md bg-gradient-to-br from-emerald-500 to-teal-600 shadow-glow-emerald">
                <Zap className="h-4 w-4 text-white" />
              </div>
              <span className="text-sm font-semibold text-white">Zorvyn</span>
            </div>
            <Link
              href="/login"
              className="flex items-center gap-1 text-sm text-zinc-500 transition-colors hover:text-zinc-200"
            >
              Sign in <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          {/* ── Hero center ──────────────────────────────────────────────── */}
          <div className="relative z-10 mx-auto flex w-full max-w-5xl flex-1 flex-col items-center justify-center pb-20 pt-10 text-center">

            {/* Badge */}
            <motion.div
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1, duration: 0.5 }}
              className="mb-7 inline-flex items-center gap-2 rounded-full border border-zinc-700/60 bg-zinc-900/50 px-3.5 py-1.5"
            >
              <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-emerald-500" />
              <span className="text-xs text-zinc-400">Full-stack finance platform</span>
            </motion.div>

            {/* Title — chars hidden via CSS, revealed by GSAP fromTo */}
            <div
              ref={heroRef}
              style={{ perspective: "1000px" }}
              className="[&_.hero-char]:opacity-0"
            >
              <h1 className="text-7xl font-bold tracking-tighter md:text-[7rem] lg:text-[8.5rem]">
                {TITLE.split("").map((char, i) => (
                  <span
                    key={i}
                    className="hero-char inline-block bg-gradient-to-b from-white via-white to-zinc-400 bg-clip-text text-transparent"
                  >
                    {char === " " ? "\u00A0" : char}
                  </span>
                ))}
              </h1>
            </div>

            <motion.p
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.8, duration: 0.6 }}
              className="mx-auto mb-8 mt-5 max-w-[420px] text-base leading-relaxed text-zinc-400"
            >
              Role-based access control, real-time analytics, and full transaction
              management — production-grade from day one.
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 1.05, duration: 0.55 }}
              className="flex flex-col items-center gap-3 sm:flex-row sm:justify-center"
            >
              <Link href="/dashboard">
                <motion.button
                  whileHover={{ scale: 1.03 }}
                  whileTap={{ scale: 0.97 }}
                  className="flex items-center gap-2 rounded-lg bg-emerald-500 px-6 py-3 text-sm font-semibold text-zinc-950 shadow-glow-emerald transition-all hover:bg-emerald-400"
                >
                  View Dashboard <ArrowRight className="h-4 w-4" />
                </motion.button>
              </Link>
              <a href="http://localhost:8000/docs" target="_blank" rel="noopener noreferrer">
                <motion.button
                  whileHover={{ scale: 1.03 }}
                  whileTap={{ scale: 0.97 }}
                  className="flex items-center gap-2 rounded-lg border border-zinc-700 px-6 py-3 text-sm font-semibold text-zinc-300 transition-colors hover:border-zinc-500 hover:text-white"
                >
                  API Docs <ExternalLink className="h-4 w-4" />
                </motion.button>
              </a>
            </motion.div>

            {/* ── Dashboard preview mockup ─────────────────────────────── */}
            <motion.div
              initial={{ opacity: 0, y: 36, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{ delay: 1.3, duration: 0.85, ease: [0.22, 1, 0.36, 1] }}
              className="relative mx-auto mt-12 hidden w-full max-w-2xl sm:block"
            >
              {/* Ambient glow beneath the card */}
              <div className="absolute -bottom-8 left-1/2 h-20 w-2/3 -translate-x-1/2 rounded-full bg-emerald-500/10 blur-3xl" />
              {/* Gradient border ring */}
              <div className="pointer-events-none absolute -inset-px rounded-2xl bg-gradient-to-b from-zinc-600/60 to-zinc-800/10" />

              {/* Window shell */}
              <div className="relative overflow-hidden rounded-2xl bg-zinc-900/90 shadow-2xl">
                {/* Window chrome */}
                <div className="flex items-center gap-1.5 border-b border-zinc-800 bg-zinc-950/70 px-4 py-2.5">
                  <span className="h-2.5 w-2.5 rounded-full bg-zinc-700/80" />
                  <span className="h-2.5 w-2.5 rounded-full bg-zinc-700/80" />
                  <span className="h-2.5 w-2.5 rounded-full bg-zinc-700/80" />
                  <span className="mx-auto text-[11px] text-zinc-600">Overview — Zorvyn Finance</span>
                  <span className="w-16" />
                </div>

                {/* Dashboard content */}
                <div className="space-y-3 p-4">
                  {/* Stat cards */}
                  <div className="grid grid-cols-4 gap-2">
                    {mockCards.map((card) => (
                      <div
                        key={card.label}
                        className={`rounded-xl border border-zinc-800 border-t-2 ${card.border} bg-zinc-950/70 p-2.5`}
                      >
                        <p className="mb-1.5 truncate text-[10px] text-zinc-600">{card.label}</p>
                        <p className={`text-sm font-bold tabular-nums ${card.color}`}>{card.value}</p>
                      </div>
                    ))}
                  </div>

                  {/* Charts */}
                  <div className="grid grid-cols-3 gap-2">
                    {/* Bar chart */}
                    <div className="col-span-2 rounded-xl border border-zinc-800 bg-zinc-950/50 p-3">
                      <div className="mb-2 flex items-center justify-between">
                        <p className="text-[10px] font-medium text-zinc-500">Monthly Trend</p>
                        <div className="flex gap-2.5">
                          <span className="flex items-center gap-1 text-[9px] text-zinc-600">
                            <span className="h-1.5 w-1.5 rounded-full bg-emerald-500/70" />Income
                          </span>
                          <span className="flex items-center gap-1 text-[9px] text-zinc-600">
                            <span className="h-1.5 w-1.5 rounded-full bg-rose-500/70" />Expense
                          </span>
                        </div>
                      </div>
                      <div className="flex h-14 items-end gap-0.5">
                        {chartBars.map((h, i) => (
                          <div key={i} className="flex flex-1 flex-col items-center justify-end gap-0.5">
                            <div className="w-full rounded-sm bg-rose-500/25" style={{ height: `${h * 0.45}%` }} />
                            <div className="w-full rounded-sm bg-emerald-500/40" style={{ height: `${h}%` }} />
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Donut chart */}
                    <div className="flex flex-col items-center justify-center rounded-xl border border-zinc-800 bg-zinc-950/50 p-3">
                      <p className="mb-2.5 text-[10px] font-medium text-zinc-500">By Category</p>
                      <div className="relative">
                        {/* r=16, circumference ≈ 100.5 */}
                        <svg viewBox="0 0 44 44" className="h-12 w-12 -rotate-90">
                          <circle cx="22" cy="22" r="16" fill="none" stroke="#27272a" strokeWidth="6" />
                          <circle cx="22" cy="22" r="16" fill="none" stroke="#10b981" strokeWidth="6"
                            strokeDasharray="40 61" strokeLinecap="round" />
                          <circle cx="22" cy="22" r="16" fill="none" stroke="#f43f5e" strokeWidth="6"
                            strokeDasharray="28 73" strokeDashoffset="-40" strokeLinecap="round" />
                          <circle cx="22" cy="22" r="16" fill="none" stroke="#3b82f6" strokeWidth="6"
                            strokeDasharray="18 83" strokeDashoffset="-68" strokeLinecap="round" />
                        </svg>
                        <div className="absolute inset-0 flex flex-col items-center justify-center">
                          <span className="text-[10px] font-bold text-zinc-300">75</span>
                          <span className="text-[8px] text-zinc-600">items</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>

            {/* Stats row */}
            <motion.div
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 1.6, duration: 0.8 }}
              className="mt-10 flex items-center"
            >
              {stats.map((s, i) => (
                <div key={s.label} className="flex items-center">
                  {i > 0 && <div className="mx-6 h-4 w-px bg-zinc-800" />}
                  <div className="text-center">
                    <p className="text-xl font-bold tabular-nums text-white">{s.value}</p>
                    <p className="text-xs text-zinc-600">{s.label}</p>
                  </div>
                </div>
              ))}
            </motion.div>
          </div>
        </section>

        {/* ── Features ─────────────────────────────────────────────────────── */}
        <section id="features" ref={featuresRef} className="mx-auto max-w-5xl px-6 py-28">
          <div className="mb-14 text-center">
            <p className="mb-3 text-xs font-semibold uppercase tracking-widest text-zinc-500">
              Core capabilities
            </p>
            <h2 className="text-3xl font-bold tracking-tight md:text-4xl">
              Built right,{" "}
              <span className="text-zinc-500">not bolted on</span>
            </h2>
          </div>
          <div className="grid gap-4 md:grid-cols-3">
            {features.map((f, i) => {
              const Icon = f.icon;
              return (
                <motion.div
                  key={i}
                  className={`feature-card group relative overflow-hidden rounded-2xl border p-6 ${f.border}`}
                  style={{
                    background: `radial-gradient(ellipse 90% 70% at 50% 0%, ${f.glow}, transparent 65%), #0d0d0f`,
                  }}
                  whileHover={{ y: -4, scale: 1.01 }}
                  transition={{ type: "spring", stiffness: 300, damping: 22 }}
                >
                  <div className="mb-5 flex items-start justify-between">
                    <div className={`inline-flex items-center justify-center rounded-lg p-2 ${f.iconBg}`}>
                      <Icon className={`h-4 w-4 ${f.accent}`} />
                    </div>
                    <span className="text-xs tabular-nums text-zinc-800 transition-colors group-hover:text-zinc-700">
                      {f.num}
                    </span>
                  </div>
                  <h3 className="mb-2 text-sm font-semibold text-white">{f.title}</h3>
                  <p className="text-sm leading-relaxed text-zinc-500">{f.description}</p>
                </motion.div>
              );
            })}
          </div>
        </section>

        {/* ── Tech Stack ───────────────────────────────────────────────────── */}
        <section id="stack" className="border-y border-zinc-800/60 bg-zinc-900/20 px-6 py-16">
          <div className="mx-auto max-w-5xl">
            <p className="mb-8 text-center text-xs font-semibold uppercase tracking-widest text-zinc-500">
              Tech stack
            </p>
            <div className="flex flex-wrap justify-center gap-2.5">
              {techStack.map((t, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, scale: 0.9 }}
                  whileInView={{ opacity: 1, scale: 1 }}
                  transition={{ delay: i * 0.04, duration: 0.3 }}
                  viewport={{ once: true }}
                  className="flex items-center gap-2 rounded-full border border-zinc-800 bg-zinc-900/80 px-4 py-1.5 transition-colors hover:border-zinc-700"
                >
                  <span className="text-sm font-medium text-zinc-200">{t.name}</span>
                  <span className="text-xs text-zinc-600">{t.tag}</span>
                </motion.div>
              ))}
            </div>
          </div>
        </section>

        {/* ── CTA ──────────────────────────────────────────────────────────── */}
        <section className="relative overflow-hidden px-6 py-28">
          <div
            className="pointer-events-none absolute inset-0"
            style={{
              background:
                "radial-gradient(ellipse 70% 100% at 50% 50%, rgba(16,185,129,0.07) 0%, transparent 70%)",
            }}
          />
          <div className="relative z-10 mx-auto max-w-xl text-center">
            <p className="mb-3 text-xs font-semibold uppercase tracking-widest text-zinc-500">
              Try it now
            </p>
            <h2 className="mb-4 text-3xl font-bold tracking-tight md:text-4xl">
              See it in action
            </h2>
            <p className="mb-8 text-sm leading-relaxed text-zinc-400">
              Explore all three access levels with demo credentials — admin, analyst, and viewer — no sign-up required.
            </p>
            <div className="flex flex-col items-center gap-3 sm:flex-row sm:justify-center">
              <Link href="/dashboard">
                <motion.button
                  whileHover={{ scale: 1.03 }}
                  whileTap={{ scale: 0.97 }}
                  className="flex items-center gap-2 rounded-lg bg-emerald-500 px-6 py-3 text-sm font-semibold text-zinc-950 shadow-glow-emerald transition-all hover:bg-emerald-400"
                >
                  Open Dashboard <ArrowRight className="h-4 w-4" />
                </motion.button>
              </Link>
              <Link
                href="/login"
                className="flex items-center gap-1.5 text-sm text-zinc-400 transition-colors hover:text-zinc-200"
              >
                Sign in with demo account <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>
        </section>

        {/* ── Footer ───────────────────────────────────────────────────────── */}
        <footer className="border-t border-zinc-800/60 px-6 py-10">
          <div className="mx-auto max-w-5xl">
            <div className="flex flex-col items-center justify-between gap-6 sm:flex-row">
              <div className="flex items-center gap-2">
                <div className="flex h-6 w-6 items-center justify-center rounded-md bg-gradient-to-br from-emerald-500 to-teal-600 shadow-glow-emerald">
                  <Zap className="h-3.5 w-3.5 text-white" />
                </div>
                <span className="text-sm font-semibold text-white">Zorvyn</span>
              </div>
              <nav className="flex items-center gap-6">
                <a href="#features" className="text-xs text-zinc-500 transition-colors hover:text-zinc-300">
                  Features
                </a>
                <a href="#stack" className="text-xs text-zinc-500 transition-colors hover:text-zinc-300">
                  Stack
                </a>
                <Link href="/dashboard" className="text-xs text-zinc-500 transition-colors hover:text-zinc-300">
                  Dashboard
                </Link>
                <Link href="/login" className="text-xs text-zinc-500 transition-colors hover:text-zinc-300">
                  Sign In
                </Link>
              </nav>
            </div>
            <div className="mt-8 border-t border-zinc-800/60" />
            <div className="mt-6 flex flex-col items-center justify-between gap-2 sm:flex-row">
              <span className="text-xs text-zinc-600">Zorvyn Finance Dashboard</span>
              <span className="text-xs text-zinc-700">Built for the Zorvyn internship assessment</span>
            </div>
          </div>
        </footer>

      </main>
    </LenisProvider>
  );
}
