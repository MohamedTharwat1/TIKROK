"use client";

import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  LineChart,
  Line,
  PieChart,
  Pie,
  Cell,
  Legend,
} from "recharts";
import { Client } from "@/lib/types";
import {
  monthlySeries,
  platformSeries,
  yearlySeries,
} from "@/lib/stats";

const PIE_COLORS = ["#d946ef", "#3b82f6", "#f97316", "#eab308"];

const axisStyle = { fontSize: 12, fill: "rgb(148 163 184)" };

function ChartCard({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <div className="card p-5">
      <h3 className="mb-4 text-sm font-bold">{title}</h3>
      <div className="h-64" dir="ltr">
        {children}
      </div>
    </div>
  );
}

export function RevenueChart({ clients }: { clients: Client[] }) {
  const data = monthlySeries(clients);
  return (
    <ChartCard title="الإيرادات الشهرية (آخر 6 أشهر)">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data}>
          <CartesianGrid strokeDasharray="3 3" stroke="rgb(100 116 139 / 0.15)" />
          <XAxis dataKey="month" tick={axisStyle} />
          <YAxis tick={axisStyle} width={50} />
          <Tooltip
            contentStyle={{
              background: "rgb(17 24 39)",
              border: "1px solid rgb(39 51 70)",
              borderRadius: 12,
              color: "#fff",
            }}
          />
          <Bar dataKey="إيراد" fill="var(--brand)" radius={[6, 6, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </ChartCard>
  );
}

export function ClientsTrendChart({ clients }: { clients: Client[] }) {
  const data = monthlySeries(clients);
  return (
    <ChartCard title="عدد العملاء الجدد شهرياً">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={data}>
          <CartesianGrid strokeDasharray="3 3" stroke="rgb(100 116 139 / 0.15)" />
          <XAxis dataKey="month" tick={axisStyle} />
          <YAxis tick={axisStyle} width={30} allowDecimals={false} />
          <Tooltip
            contentStyle={{
              background: "rgb(17 24 39)",
              border: "1px solid rgb(39 51 70)",
              borderRadius: 12,
              color: "#fff",
            }}
          />
          <Line
            type="monotone"
            dataKey="عملاء"
            stroke="#3b82f6"
            strokeWidth={3}
            dot={{ r: 4 }}
          />
        </LineChart>
      </ResponsiveContainer>
    </ChartCard>
  );
}

export function PlatformChart({ clients }: { clients: Client[] }) {
  const data = platformSeries(clients);
  return (
    <ChartCard title="توزيع العملاء حسب المنصة">
      <ResponsiveContainer width="100%" height="100%">
        <PieChart>
          <Pie
            data={data}
            dataKey="value"
            nameKey="name"
            cx="50%"
            cy="50%"
            outerRadius={85}
            innerRadius={45}
            paddingAngle={3}
          >
            {data.map((_, i) => (
              <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />
            ))}
          </Pie>
          <Legend />
          <Tooltip
            contentStyle={{
              background: "rgb(17 24 39)",
              border: "1px solid rgb(39 51 70)",
              borderRadius: 12,
              color: "#fff",
            }}
          />
        </PieChart>
      </ResponsiveContainer>
    </ChartCard>
  );
}

export function YearlyChart({ clients }: { clients: Client[] }) {
  const data = yearlySeries(clients);
  return (
    <ChartCard title="الإيرادات السنوية">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data}>
          <CartesianGrid strokeDasharray="3 3" stroke="rgb(100 116 139 / 0.15)" />
          <XAxis dataKey="year" tick={axisStyle} />
          <YAxis tick={axisStyle} width={60} />
          <Tooltip
            contentStyle={{
              background: "rgb(17 24 39)",
              border: "1px solid rgb(39 51 70)",
              borderRadius: 12,
              color: "#fff",
            }}
          />
          <Bar dataKey="إيراد" fill="#f97316" radius={[6, 6, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </ChartCard>
  );
}
