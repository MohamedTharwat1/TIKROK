"use client";

import { FileText, FileDown, Users, TrendingUp, Award, UserMinus } from "lucide-react";
import { useStore } from "@/lib/store";
import { useHydrated } from "@/lib/useHydrated";
import { computeStats, platformSeries } from "@/lib/stats";
import { totalCollected, monthlyRecurringRevenue, isMonthPaid } from "@/lib/billing";
import { PageHeader, StatCard, Money } from "@/components/ui";
import {
  RevenueChart,
  YearlyChart,
  ClientsTrendChart,
  PlatformChart,
} from "@/components/Charts";
import { exportClientsToExcel } from "@/lib/excel";
import { exportClientsToPDF } from "@/lib/pdf";
import { formatMoney, formatNumber } from "@/lib/utils";

export default function ReportsPage() {
  const clients = useStore((s) => s.clients);
  const hydrated = useHydrated();
  const data = hydrated ? clients : [];

  const s = computeStats(data);
  const platforms = platformSeries(data);
  const topPlatform = platforms.sort((a, b) => b.value - a.value)[0];

  return (
    <div>
      <PageHeader
        title="التقارير والرسوم البيانية"
        subtitle="تحليل شامل للأداء والإيرادات والعملاء"
        actions={
          <>
            <button className="btn-ghost" onClick={() => exportClientsToExcel(data)}>
              <FileDown size={16} /> تصدير Excel
            </button>
            <button
              className="btn-brand"
              onClick={() => exportClientsToPDF(data, "التقرير الشامل للعملاء")}
            >
              <FileText size={16} /> تصدير PDF
            </button>
          </>
        }
      />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          title="إجمالي المحصّل"
          value={hydrated ? <Money value={totalCollected(data)} /> : "—"}
          hint={hydrated ? `MRR: ${formatMoney(monthlyRecurringRevenue(data))}` : ""}
          icon={TrendingUp}
          tone="emerald"
        />
        <StatCard
          title="العملاء الجدد هذا الشهر"
          value={hydrated ? formatNumber(s.newThisMonth) : "—"}
          icon={Users}
          tone="blue"
        />
        <StatCard
          title="غير المحصّلين هذا الشهر"
          value={hydrated ? formatNumber(s.unpaidThisMonth) : "—"}
          hint="لم يُدفع اشتراك الشهر الحالي"
          icon={UserMinus}
          tone="rose"
        />
        <StatCard
          title="أكثر منصة استخداماً"
          value={hydrated && topPlatform ? topPlatform.name : "—"}
          hint={hydrated && topPlatform ? `${topPlatform.value} عميل` : ""}
          icon={Award}
          tone="amber"
        />
      </div>

      <div className="mt-6 grid grid-cols-1 gap-4 lg:grid-cols-2">
        <RevenueChart clients={data} />
        <YearlyChart clients={data} />
        <ClientsTrendChart clients={data} />
        <PlatformChart clients={data} />
      </div>

      {/* جدول ملخص شهري */}
      <div className="mt-6 card p-5">
        <h3 className="mb-4 text-sm font-bold">ملخص حسب المنصة</h3>
        <div className="overflow-x-auto">
          <table className="w-full text-right text-sm">
            <thead>
              <tr className="border-b border-surface-border text-xs text-content-muted">
                <th className="px-3 py-2 font-semibold">المنصة</th>
                <th className="px-3 py-2 font-semibold">عدد العملاء</th>
                <th className="px-3 py-2 font-semibold">إيراد شهري متكرر</th>
                <th className="px-3 py-2 font-semibold">مدفوع هذا الشهر</th>
              </tr>
            </thead>
            <tbody>
              {platforms.map((p) => {
                const list = data.filter((c) => c.platforms.includes(p.name));
                return (
                  <tr key={p.name} className="border-b border-surface-border/60 last:border-0">
                    <td className="px-3 py-2.5 font-semibold">{p.name}</td>
                    <td className="px-3 py-2.5">{formatNumber(p.value)}</td>
                    <td className="px-3 py-2.5">
                      <Money value={list.reduce((a, c) => a + c.monthlyFee, 0)} />
                    </td>
                    <td className="px-3 py-2.5">
                      {formatNumber(list.filter((c) => isMonthPaid(c)).length)}
                    </td>
                  </tr>
                );
              })}
              {platforms.length === 0 && (
                <tr>
                  <td colSpan={4} className="py-8 text-center text-content-muted">
                    لا توجد بيانات
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
