"use client";

import { useEffect, useState } from "react";
import dynamic from "next/dynamic";
import { motion } from "framer-motion";
import { toast } from "sonner";
import { useAuth } from "@/lib/auth-context";
import { dashboardApi } from "@/lib/api";
import type { CategoryBreakdown, DashboardSummary, MonthlyTrend, RecentActivity } from "@/lib/api";
import { Header } from "@/components/layout/Header";
import { ArrowDownRight, ArrowUpRight, DollarSign, Hash } from "lucide-react";

// Dynamic imports to avoid SSR issues with Recharts DOM usage
const AreaTrendChart = dynamic(
  () => import("@/components/charts/AreaTrendChart").then((m) => m.AreaTrendChart),
  { ssr: false }
);
const CategoryPieChart = dynamic(
  () => import("@/components/charts/CategoryPieChart").then((m) => m.CategoryPieChart),
  { ssr: false }
);

function formatCurrency(v: number) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(v);
}

const statCards = (s: DashboardSummary) => [
  {
    label: "Total Income",
    value: formatCurrency(s.total_income),
    icon: ArrowUpRight,
    color: "text-emerald-400",
    bg: "bg-emerald-500/10",
  },
  {
    label: "Total Expenses",
    value: formatCurrency(s.total_expenses),
    icon: ArrowDownRight,
    color: "text-rose-400",
    bg: "bg-rose-500/10",
  },
  {
    label: "Net Balance",
    value: formatCurrency(s.net_balance),
    icon: DollarSign,
    color: s.net_balance >= 0 ? "text-emerald-400" : "text-rose-400",
    bg: s.net_balance >= 0 ? "bg-emerald-500/10" : "bg-rose-500/10",
  },
  {
    label: "Total Records",
    value: s.record_count.toLocaleString(),
    icon: Hash,
    color: "text-blue-400",
    bg: "bg-blue-500/10",
  },
];

export default function DashboardOverview() {
  const { token } = useAuth();
  const [summary, setSummary] = useState<DashboardSummary | null>(null);
  const [trend, setTrend] = useState<MonthlyTrend[]>([]);
  const [categories, setCategories] = useState<CategoryBreakdown[]>([]);
  const [recent, setRecent] = useState<RecentActivity[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!token) return;
    Promise.all([
      dashboardApi.summary(token),
      dashboardApi.monthlyTrend(token),
      dashboardApi.categoryBreakdown(token),
      dashboardApi.recentActivity(token),
    ])
      .then(([s, t, c, r]) => {
        setSummary(s.data);
        setTrend(t.data);
        setCategories(c.data);
        setRecent(r.data);
      })
      .catch(() => toast.error("Failed to load dashboard data"))
      .finally(() => setLoading(false));
  }, [token]);

  if (loading) {
    return (
      <div className="flex flex-1 items-center justify-center">
        <div className="h-5 w-5 animate-spin rounded-full border-2 border-zinc-700 border-t-emerald-500" />
      </div>
    );
  }

  return (
    <>
      <Header title="Overview" description="Your financial snapshot at a glance" />
      <div className="flex-1 space-y-6 p-6">
        {/* Stat cards */}
        {summary && (
          <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
            {statCards(summary).map((card, i) => {
              const Icon = card.icon;
              return (
                <motion.div
                  key={card.label}
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.08 }}
                  className="rounded-xl border border-zinc-800 bg-zinc-900 p-4"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs text-zinc-500">{card.label}</span>
                    <div className={`rounded-lg p-1.5 ${card.bg}`}>
                      <Icon className={`h-3.5 w-3.5 ${card.color}`} />
                    </div>
                  </div>
                  <p className={`mt-2 text-2xl font-bold ${card.color}`}>{card.value}</p>
                </motion.div>
              );
            })}
          </div>
        )}

        {/* Charts */}
        <div className="grid gap-4 lg:grid-cols-3">
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.35 }}
            className="col-span-2 rounded-xl border border-zinc-800 bg-zinc-900 p-5"
          >
            <h3 className="mb-4 text-sm font-medium text-zinc-300">Monthly Trend</h3>
            <AreaTrendChart data={trend} />
            <div className="mt-3 flex gap-4">
              <div className="flex items-center gap-1.5 text-xs text-zinc-500">
                <span className="h-2 w-2 rounded-full bg-emerald-500" /> Income
              </div>
              <div className="flex items-center gap-1.5 text-xs text-zinc-500">
                <span className="h-2 w-2 rounded-full bg-rose-500" /> Expense
              </div>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.45 }}
            className="rounded-xl border border-zinc-800 bg-zinc-900 p-5"
          >
            <h3 className="mb-1 text-sm font-medium text-zinc-300">By Category</h3>
            <CategoryPieChart data={categories} />
          </motion.div>
        </div>

        {/* Recent activity */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.55 }}
          className="rounded-xl border border-zinc-800 bg-zinc-900"
        >
          <div className="border-b border-zinc-800 px-5 py-4">
            <h3 className="text-sm font-medium text-zinc-300">Recent Activity</h3>
          </div>
          <div className="divide-y divide-zinc-800">
            {recent.map((item) => (
              <div key={item.id} className="flex items-center justify-between px-5 py-3">
                <div>
                  <p className="text-sm text-zinc-200 capitalize">{item.category}</p>
                  <p className="text-xs text-zinc-500">
                    {item.user_name} · {item.date}
                  </p>
                </div>
                <span
                  className={`text-sm font-medium ${
                    item.type === "income" ? "text-emerald-400" : "text-rose-400"
                  }`}
                >
                  {item.type === "income" ? "+" : "-"}
                  {formatCurrency(item.amount)}
                </span>
              </div>
            ))}
          </div>
        </motion.div>
      </div>
    </>
  );
}
