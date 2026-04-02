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
    iconBg: "bg-emerald-500/10",
    border: "border-t-emerald-500/40",
  },
  {
    label: "Total Expenses",
    value: formatCurrency(s.total_expenses),
    icon: ArrowDownRight,
    color: "text-rose-400",
    iconBg: "bg-rose-500/10",
    border: "border-t-rose-500/40",
  },
  {
    label: "Net Balance",
    value: formatCurrency(s.net_balance),
    icon: DollarSign,
    color: s.net_balance >= 0 ? "text-emerald-400" : "text-rose-400",
    iconBg: s.net_balance >= 0 ? "bg-emerald-500/10" : "bg-rose-500/10",
    border: s.net_balance >= 0 ? "border-t-emerald-500/40" : "border-t-rose-500/40",
  },
  {
    label: "Total Records",
    value: s.record_count.toLocaleString(),
    icon: Hash,
    color: "text-blue-400",
    iconBg: "bg-blue-500/10",
    border: "border-t-blue-500/40",
  },
];

function StatCardSkeleton() {
  return (
    <div className="rounded-xl border border-zinc-800 bg-zinc-900 p-4">
      <div className="flex items-center justify-between">
        <div className="skeleton h-3 w-20 rounded" />
        <div className="skeleton h-7 w-7 rounded-lg" />
      </div>
      <div className="skeleton mt-3 h-8 w-32 rounded" />
    </div>
  );
}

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

  return (
    <>
      <Header title="Overview" description="Your financial snapshot at a glance" />
      <div className="flex-1 space-y-5 p-6">
        {/* Stat cards */}
        <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          {loading || !summary
            ? Array.from({ length: 4 }).map((_, i) => <StatCardSkeleton key={i} />)
            : statCards(summary).map((card, i) => {
                const Icon = card.icon;
                return (
                  <motion.div
                    key={card.label}
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: i * 0.07, duration: 0.35 }}
                    className={`rounded-xl border border-zinc-800 border-t-2 ${card.border} bg-zinc-900 p-4`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xs text-zinc-500">{card.label}</span>
                      <div className={`rounded-lg p-1.5 ${card.iconBg}`}>
                        <Icon className={`h-3.5 w-3.5 ${card.color}`} />
                      </div>
                    </div>
                    <p className={`mt-2.5 text-2xl font-bold tabular-nums tracking-tight ${card.color}`}>
                      {card.value}
                    </p>
                  </motion.div>
                );
              })}
        </div>

        {/* Charts */}
        <div className="grid gap-4 lg:grid-cols-3">
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3, duration: 0.35 }}
            className="col-span-2 rounded-xl border border-zinc-800 bg-zinc-900 p-5"
          >
            <div className="mb-1 flex items-center justify-between">
              <h3 className="text-sm font-medium text-zinc-200">Monthly Trend</h3>
              <div className="flex gap-3">
                <span className="flex items-center gap-1.5 text-xs text-zinc-500">
                  <span className="h-2 w-2 rounded-full bg-emerald-500" /> Income
                </span>
                <span className="flex items-center gap-1.5 text-xs text-zinc-500">
                  <span className="h-2 w-2 rounded-full bg-rose-500" /> Expense
                </span>
              </div>
            </div>
            <div className="mt-4">
              {loading ? (
                <div className="skeleton h-[220px] w-full rounded-lg" />
              ) : (
                <AreaTrendChart data={trend} />
              )}
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.38, duration: 0.35 }}
            className="rounded-xl border border-zinc-800 bg-zinc-900 p-5"
          >
            <h3 className="mb-3 text-sm font-medium text-zinc-200">By Category</h3>
            {loading ? (
              <div className="flex flex-col gap-3">
                <div className="skeleton mx-auto h-[176px] w-[176px] rounded-full" />
                <div className="grid grid-cols-2 gap-x-3 gap-y-1.5">
                  {Array.from({ length: 6 }).map((_, i) => (
                    <div key={i} className="flex items-center gap-1.5">
                      <div className="skeleton h-2 w-2 rounded-full" />
                      <div className="skeleton h-3 w-14 rounded" />
                    </div>
                  ))}
                </div>
              </div>
            ) : (
              <CategoryPieChart data={categories} />
            )}
          </motion.div>
        </div>

        {/* Recent activity */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.45, duration: 0.35 }}
          className="rounded-xl border border-zinc-800 bg-zinc-900"
        >
          <div className="border-b border-zinc-800 px-5 py-3.5">
            <h3 className="text-sm font-medium text-zinc-200">Recent Activity</h3>
          </div>
          {loading ? (
            <div className="divide-y divide-zinc-800">
              {Array.from({ length: 5 }).map((_, i) => (
                <div key={i} className="flex items-center justify-between px-5 py-3">
                  <div className="space-y-1.5">
                    <div className="skeleton h-3.5 w-24 rounded" />
                    <div className="skeleton h-3 w-36 rounded" />
                  </div>
                  <div className="skeleton h-4 w-20 rounded" />
                </div>
              ))}
            </div>
          ) : (
            <div className="divide-y divide-zinc-800/60">
              {recent.map((item) => (
                <div
                  key={item.id}
                  className={`flex items-center justify-between border-l-2 px-5 py-3 ${
                    item.type === "income" ? "border-l-emerald-500/40" : "border-l-rose-500/40"
                  }`}
                >
                  <div>
                    <p className="text-sm font-medium capitalize text-zinc-200">{item.category}</p>
                    <p className="text-xs text-zinc-500">
                      {item.user_name} · {item.date}
                      {item.description && (
                        <span className="text-zinc-600"> · {item.description}</span>
                      )}
                    </p>
                  </div>
                  <span
                    className={`text-sm font-semibold tabular-nums ${
                      item.type === "income" ? "text-emerald-400" : "text-rose-400"
                    }`}
                  >
                    {item.type === "income" ? "+" : "-"}
                    {formatCurrency(item.amount)}
                  </span>
                </div>
              ))}
            </div>
          )}
        </motion.div>
      </div>
    </>
  );
}
