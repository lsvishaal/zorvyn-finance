"use client";

import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from "recharts";
import type { CategoryBreakdown } from "@/lib/api";

interface Props {
  data: CategoryBreakdown[];
}

const COLORS = [
  "#10b981", "#f43f5e", "#f59e0b", "#3b82f6", "#8b5cf6",
  "#06b6d4", "#ec4899", "#84cc16",
];

const formatINR = (v: number) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(v);

function CustomTooltip({ active, payload }: { active?: boolean; payload?: { name: string; value: number; fill: string }[] }) {
  if (!active || !payload?.length) return null;
  const d = payload[0];
  return (
    <div className="rounded-lg border border-zinc-700 bg-zinc-900 px-3 py-2 shadow-xl">
      <p className="text-xs font-medium capitalize text-zinc-200">{d.name}</p>
      <p className="text-xs tabular-nums" style={{ color: d.fill }}>{formatINR(d.value)}</p>
    </div>
  );
}

export function CategoryPieChart({ data }: Props) {
  const aggregated = data.reduce<Record<string, number>>((acc, item) => {
    acc[item.category] = (acc[item.category] || 0) + item.total;
    return acc;
  }, {});

  const chartData = Object.entries(aggregated)
    .map(([name, value]) => ({ name, value }))
    .sort((a, b) => b.value - a.value)
    .slice(0, 8);

  const total = chartData.reduce((s, d) => s + d.value, 0);

  if (chartData.length === 0) {
    return (
      <div className="flex h-48 items-center justify-center text-sm text-zinc-600">
        No category data
      </div>
    );
  }

  return (
    <div className="flex flex-col">
      {/* Donut chart with center text */}
      <div className="relative">
        <ResponsiveContainer width="100%" height={176}>
          <PieChart>
            <Pie
              data={chartData}
              cx="50%"
              cy="50%"
              innerRadius={52}
              outerRadius={80}
              paddingAngle={2}
              dataKey="value"
              isAnimationActive={false}
            >
              {chartData.map((_, index) => (
                <Cell
                  key={index}
                  fill={COLORS[index % COLORS.length]}
                  strokeWidth={0}
                />
              ))}
            </Pie>
            <Tooltip content={<CustomTooltip />} />
          </PieChart>
        </ResponsiveContainer>
        {/* Center label */}
        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-[9px] font-medium uppercase tracking-widest text-zinc-500">
            Total
          </span>
          <span className="mt-0.5 text-sm font-bold tabular-nums text-zinc-200">
            {formatINR(total)}
          </span>
        </div>
      </div>

      {/* Legend grid */}
      <div className="mt-2 grid grid-cols-2 gap-x-3 gap-y-1.5">
        {chartData.slice(0, 6).map((item, i) => (
          <div key={item.name} className="flex items-center gap-1.5 min-w-0">
            <span
              className="h-2 w-2 shrink-0 rounded-full"
              style={{ backgroundColor: COLORS[i % COLORS.length] }}
            />
            <span className="truncate text-xs capitalize text-zinc-400">
              {item.name}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
