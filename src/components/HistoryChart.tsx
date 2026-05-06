"use client";

import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Cell,
} from "recharts";
import { DividendEntry } from "@/lib/types";

interface Props {
  history: DividendEntry[];
  current: DividendEntry;
}

export default function HistoryChart({ history, current }: Props) {
  // Combine current + history, take latest 6, then reverse for chronological display
  const all = [current, ...history].slice(0, 6).reverse();

  const data = all.map((entry) => ({
    label: `${entry.month}월`,
    amount: entry.amountPerShare,
  }));

  const maxAmount = Math.max(...data.map((d) => d.amount));

  return (
    <div className="bg-white rounded-2xl shadow p-6">
      <h2 className="text-sm font-semibold text-gray-500 mb-4">
        최근 6개월 배당금 추이 (원/주)
      </h2>
      <ResponsiveContainer width="100%" height={200}>
        <BarChart data={data} margin={{ top: 4, right: 8, left: -16, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f0f0f0" />
          <XAxis
            dataKey="label"
            tick={{ fontSize: 13, fill: "#6b7280" }}
            axisLine={false}
            tickLine={false}
          />
          <YAxis
            tick={{ fontSize: 12, fill: "#6b7280" }}
            axisLine={false}
            tickLine={false}
          />
          <Tooltip
            formatter={(value) => {
              if (typeof value === "number") {
                return [`${value}원`, "주당 배당금"];
              }
              return ["-", "주당 배당금"];
            }}
            contentStyle={{ borderRadius: "8px", border: "none", boxShadow: "0 2px 8px rgba(0,0,0,0.1)" }}
          />
          <Bar dataKey="amount" radius={[6, 6, 0, 0]}>
            {data.map((entry, index) => (
              <Cell
                key={index}
                fill={entry.amount === maxAmount ? "#3b82f6" : "#bfdbfe"}
              />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
