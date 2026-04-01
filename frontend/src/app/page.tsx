"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { LenisProvider } from "@/components/animations/LenisProvider";
import { ArrowRight, ExternalLink, Lock, TrendingUp, Zap } from "lucide-react";

gsap.registerPlugin(ScrollTrigger);

const features = [
  {
    icon: Lock,
    title: "Role-Based Access Control",
    description:
      "Three distinct roles — viewer, analyst, and admin — with declarative FastAPI Depends() gates on every endpoint. No endpoint is left unprotected.",
    accent: "text-emerald-400",
    border: "border-emerald-900/50",
  },
  {
    icon: TrendingUp,
    title: "Real-Time Analytics",
    description:
      "Monthly income/expense trends, category breakdowns, and portfolio summaries — all computed with raw SQL aggregations directly in the database.",
    accent: "text-blue-400",
    border: "border-blue-900/50",
  },
  {
    icon: Zap,
    title: "Transaction Management",
    description:
      "Full CRUD with role-scoped mutations. Analysts manage their own records; admins have full control. Ownership enforced atomically at the query level.",
    accent: "text-violet-400",
    border: "border-violet-900/50",
  },
];

const techStack = [
  { name: "FastAPI", tag: "backend" },
  { name: "SQLite", tag: "database" },
  { name: "JWT + RBAC", tag: "security" },
  { name: "Next.js 14", tag: "frontend" },
  { name: "Tailwind CSS", tag: "styling" },
  { name: "Framer Motion", tag: "animation" },
  { name: "Recharts", tag: "data viz" },
  { name: "pytest", tag: "testing" },
];

const TITLE = "Finance OS";

export default function LandingPage() {
  const heroRef = useRef<HTMLDivElement>(null);
  const featuresRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // Hero text reveal
    const chars = heroRef.current?.querySelectorAll(".hero-char");
    if (chars?.length) {
      gsap.from(chars, {
        y: 80,
        opacity: 0,
        rotateX: -30,
        stagger: 0.04,
        duration: 1,
        ease: "power4.out",
        delay: 0.1,
      });
    }

    // Feature cards scroll-triggered stagger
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
          y: 60,
          opacity: 0,
          scale: 0.97,
        });
      });
    }

    return () => {
      ScrollTrigger.getAll().forEach((t) => t.kill());
    };
  }, []);

  return (
    <LenisProvider>
      <main className="min-h-screen bg-zinc-950 text-white">
        {/* ── Hero ─────────────────────────────────────────────────────────── */}
        <section className="relative flex min-h-screen flex-col items-center justify-center px-6 text-center">
          {/* Background grid */}
          <div
            className="pointer-events-none absolute inset-0 opacity-[0.03]"
            style={{
              backgroundImage:
                "linear-gradient(rgba(255,255,255,0.5) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.5) 1px, transparent 1px)",
              backgroundSize: "64px 64px",
            }}
          />

          <div ref={heroRef} className="perspective-1000 relative z-10">
            <h1 className="mb-4 text-7xl font-bold tracking-tighter md:text-9xl">
              {TITLE.split("").map((char, i) => (
                <span key={i} className="hero-char inline-block">
                  {char === " " ? "\u00A0" : char}
                </span>
              ))}
            </h1>

            <motion.p
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.8, duration: 0.7 }}
              className="mx-auto mb-10 max-w-lg text-lg text-zinc-400"
            >
              A production-grade finance platform with role-based access control,
              real-time analytics, and a beautiful dashboard.
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 1.1, duration: 0.6 }}
              className="flex flex-col items-center gap-3 sm:flex-row sm:justify-center"
            >
              <Link href="/dashboard">
                <motion.button
                  whileHover={{ scale: 1.04 }}
                  whileTap={{ scale: 0.97 }}
                  className="flex items-center gap-2 rounded-lg bg-emerald-500 px-6 py-3 text-sm font-semibold text-zinc-950 transition-colors hover:bg-emerald-400"
                >
                  View Dashboard <ArrowRight className="h-4 w-4" />
                </motion.button>
              </Link>
              <a href="http://localhost:8000/docs" target="_blank" rel="noopener noreferrer">
                <motion.button
                  whileHover={{ scale: 1.04 }}
                  whileTap={{ scale: 0.97 }}
                  className="flex items-center gap-2 rounded-lg border border-zinc-700 px-6 py-3 text-sm font-semibold text-zinc-300 transition-colors hover:border-zinc-500 hover:text-white"
                >
                  API Docs <ExternalLink className="h-4 w-4" />
                </motion.button>
              </a>
            </motion.div>
          </div>

          {/* Scroll hint */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 2, duration: 1 }}
            className="absolute bottom-10 left-1/2 -translate-x-1/2"
          >
            <div className="flex h-10 w-6 items-start justify-center rounded-full border border-zinc-700 p-1">
              <motion.div
                animate={{ y: [0, 12, 0] }}
                transition={{ repeat: Infinity, duration: 1.5, ease: "easeInOut" }}
                className="h-2 w-1 rounded-full bg-zinc-500"
              />
            </div>
          </motion.div>
        </section>

        {/* ── Features ─────────────────────────────────────────────────────── */}
        <section ref={featuresRef} className="mx-auto max-w-5xl px-6 py-32">
          <div className="mb-16 text-center">
            <p className="mb-3 text-sm font-medium uppercase tracking-widest text-zinc-500">
              Built for scale
            </p>
            <h2 className="text-4xl font-bold tracking-tight">
              Everything you need,{" "}
              <span className="text-zinc-500">nothing you don&apos;t</span>
            </h2>
          </div>
          <div className="grid gap-6 md:grid-cols-3">
            {features.map((f, i) => {
              const Icon = f.icon;
              return (
                <motion.div
                  key={i}
                  className={`feature-card rounded-xl border bg-zinc-900/60 p-6 ${f.border}`}
                  whileHover={{ scale: 1.02, y: -4 }}
                  transition={{ type: "spring", stiffness: 300, damping: 20 }}
                >
                  <div className={`mb-4 ${f.accent}`}>
                    <Icon className="h-6 w-6" />
                  </div>
                  <h3 className="mb-2 text-base font-semibold text-white">{f.title}</h3>
                  <p className="text-sm leading-relaxed text-zinc-400">{f.description}</p>
                </motion.div>
              );
            })}
          </div>
        </section>

        {/* ── Tech Stack ───────────────────────────────────────────────────── */}
        <section className="border-y border-zinc-800 bg-zinc-900/30 px-6 py-20">
          <div className="mx-auto max-w-3xl text-center">
            <p className="mb-10 text-sm font-medium uppercase tracking-widest text-zinc-500">
              Tech stack
            </p>
            <div className="flex flex-wrap justify-center gap-3">
              {techStack.map((t, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, scale: 0.9 }}
                  whileInView={{ opacity: 1, scale: 1 }}
                  transition={{ delay: i * 0.05 }}
                  viewport={{ once: true }}
                  className="flex items-center gap-2 rounded-full border border-zinc-700 bg-zinc-900 px-4 py-1.5"
                >
                  <span className="text-sm font-medium text-zinc-200">{t.name}</span>
                  <span className="text-xs text-zinc-600">{t.tag}</span>
                </motion.div>
              ))}
            </div>
          </div>
        </section>

        {/* ── Footer ───────────────────────────────────────────────────────── */}
        <footer className="flex items-center justify-center px-6 py-10 text-sm text-zinc-600">
          <span>Zorvyn Finance — Built for the Zorvyn internship assessment</span>
        </footer>
      </main>
    </LenisProvider>
  );
}
