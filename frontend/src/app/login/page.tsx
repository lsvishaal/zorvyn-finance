"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { motion } from "framer-motion";
import { toast } from "sonner";
import { useAuth } from "@/lib/auth-context";
import { Zap } from "lucide-react";

const DEMO_CREDENTIALS = [
  { email: "admin@zorvyn.dev", password: "admin123", role: "admin" },
  { email: "analyst@zorvyn.dev", password: "analyst123", role: "analyst" },
  { email: "viewer@zorvyn.dev", password: "viewer123", role: "viewer" },
];

const roleBadge: Record<string, string> = {
  admin: "bg-violet-500/15 text-violet-400",
  analyst: "bg-blue-500/15 text-blue-400",
  viewer: "bg-zinc-700/40 text-zinc-500",
};

const inputCls =
  "w-full rounded-lg border border-zinc-700/80 bg-zinc-900/80 px-3 py-2.5 text-sm text-white placeholder-zinc-600 outline-none transition-colors focus:border-zinc-500 focus:ring-1 focus:ring-zinc-500/30";

export default function LoginPage() {
  const router = useRouter();
  const { login } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    const ok = await login(email, password);
    setLoading(false);
    if (ok) {
      router.replace("/dashboard");
    } else {
      toast.error("Invalid email or password");
    }
  };

  const fillDemo = (cred: (typeof DEMO_CREDENTIALS)[0]) => {
    setEmail(cred.email);
    setPassword(cred.password);
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-zinc-950 px-4">
      {/* Radial glow */}
      <div
        className="pointer-events-none absolute inset-0 opacity-30"
        style={{
          background:
            "radial-gradient(ellipse 60% 50% at 50% 0%, rgba(16,185,129,0.08) 0%, transparent 100%)",
        }}
      />

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45 }}
        className="relative w-full max-w-sm"
      >
        {/* Logo */}
        <div className="mb-8 flex items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-md bg-gradient-to-br from-emerald-500 to-teal-600">
            <Zap className="h-4 w-4 text-white" />
          </div>
          <span className="text-lg font-semibold text-white">Zorvyn</span>
        </div>

        <h1 className="mb-1 text-2xl font-bold text-white">Welcome back</h1>
        <p className="mb-7 text-sm text-zinc-500">Sign in to continue to your dashboard</p>

        {/* Card */}
        <div className="rounded-2xl border border-zinc-800/80 bg-zinc-900/60 p-6 ring-1 ring-white/[0.04] backdrop-blur-sm">
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="mb-1.5 block text-xs font-medium text-zinc-400">
                Email address
              </label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                required
                autoComplete="email"
                className={inputCls}
              />
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-medium text-zinc-400">
                Password
              </label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                required
                autoComplete="current-password"
                className={inputCls}
              />
            </div>
            <motion.button
              type="submit"
              disabled={loading}
              whileHover={{ scale: loading ? 1 : 1.01 }}
              whileTap={{ scale: loading ? 1 : 0.98 }}
              className="mt-1 w-full rounded-lg bg-emerald-500 py-2.5 text-sm font-semibold text-zinc-950 transition-colors hover:bg-emerald-400 disabled:opacity-60"
            >
              {loading ? "Signing in…" : "Sign in"}
            </motion.button>
          </form>
        </div>

        {/* Demo credentials */}
        <div className="mt-4 rounded-xl border border-zinc-800/80 bg-zinc-900/40 p-4">
          <p className="mb-2.5 text-[10px] font-semibold uppercase tracking-widest text-zinc-500">
            Demo credentials
          </p>
          <div className="space-y-1">
            {DEMO_CREDENTIALS.map((cred) => (
              <button
                key={cred.role}
                onClick={() => fillDemo(cred)}
                className="w-full rounded-lg px-3 py-2 text-left transition-colors hover:bg-zinc-800/60"
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-medium text-zinc-300">{cred.email}</span>
                  <span
                    className={`rounded-full px-2 py-0.5 text-[10px] font-medium capitalize ${roleBadge[cred.role]}`}
                  >
                    {cred.role}
                  </span>
                </div>
                <div className="mt-0.5 text-[11px] text-zinc-600">{cred.password}</div>
              </button>
            ))}
          </div>
        </div>

        <p className="mt-5 text-center text-xs text-zinc-600">
          <Link href="/" className="transition-colors hover:text-zinc-400">
            ← Back to home
          </Link>
        </p>
      </motion.div>
    </div>
  );
}
