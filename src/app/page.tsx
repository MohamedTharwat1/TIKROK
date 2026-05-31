"use client";

import Link from "next/link";
import {
  Users,
  CheckCircle2,
  CircleDashed,
  Wallet,
  AlarmClock,
  TrendingUp,
  CalendarRange,
  ArrowLeft,
} from "lucide-react";
import { useStore } from "@/lib/store";
import { useHydrated } from "@/lib/useHydrated";
import { computeStats } from "@/lib/stats";
import { computeAlerts } from "@/lib/notifications";
import { PageHeader, StatCard, Money } from "@/components/ui";
import { RevenueChart, PlatformChart, ClientsTrendChart } from "@/components/Charts";
import { daysUntil, formatDate, formatMoney, formatNumber } from "@/lib/utils";

export default function DashboardPage() {
  const clients = useStore((s) => s.clients);
  const settings = useStore((s) => s.settings);
  const hydrated = useHydrated();

  const s = computeStats(clients);
  const alerts = hydrated ? computeAlerts(clients, settings) : [];
  const todayList = hydrated
    ? clients
        .filter((c) => {
          const d = daysUntil(c.nextFollowUp);
          return d !== null && d <= 0;
        })
        .slice(0, 6)
    : [];

  const n = (v: number) => (hydrated ? formatNumber(v) : "—");
  const m = (v: number) => (hydrated ? <Money value={v} /> : "—");

  return (
    <div>
      <PageHeader
        title="لوحة التحكم"
        subtitle="نظرة شاملة على عملائك وحملاتك الإعلانية"
      />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard title="إجمالي العملاء" value={n(s.total)} icon={Users} tone="brand" delay={0} href="/clients" />
        <StatCard title="مدفوع هذا الشهر" value={n(s.paidThisMonth)} icon={CheckCircle2} tone="emerald" delay={40} href="/smart/paid" />
        <StatCard title="لم يُحصّل هذا الشهر" value={n(s.unpaidThisMonth)} icon={CircleDashed} tone="slate" delay={80} href="/smart/unpaid" />
        <StatCard title="متأخرو الدفع" value={n(s.latePayment)} icon={Wallet} tone="rose" delay={120} href="/smart/late" />
        <StatCard title="متابعات اليوم" value={n(s.followToday)} icon={AlarmClock} tone="amber" delay={160} href="/smart/today" />
        <StatCard title="تحصيلات مستحقة خلال 7 أيام" value={n(s.dueSoon)} icon={CalendarRange} tone="blue" delay={200} href="/smart/expiring" />
        <StatCard title="الإيراد الشهري المتكرر (MRR)" value={m(s.monthlyRevenue)} hint={`المحصّل هذا الشهر: ${hydrated ? formatMoney(s.collectedThisMonth) : "—"}`} icon={TrendingUp} tone="emerald" delay={240} href="/reports" />
        <StatCard title="الإيراد السنوي المتوقع" value={m(s.yearlyRevenue)} hint={s.overdueTotal > 0 && hydrated ? `متأخرات: ${formatMoney(s.overdueTotal)}` : undefined} icon={TrendingUp} tone="brand" delay={280} href="/reports" />
      </div>

      {/* الرسوم */}
      <div className="mt-6 grid grid-cols-1 gap-4 lg:grid-cols-2">
        <RevenueChart clients={hydrated ? clients : []} />
        <PlatformChart clients={hydrated ? clients : []} />
      </div>
      <div className="mt-4 grid grid-cols-1 gap-4 lg:grid-cols-2">
        <ClientsTrendChart clients={hydrated ? clients : []} />

        {/* تنبيهات سريعة */}
        <div className="card p-5">
          <div className="mb-4 flex items-center justify-between">
            <h3 className="text-sm font-bold">أحدث التنبيهات</h3>
            <Link href="/notifications" className="text-xs font-semibold text-brand">
              عرض الكل
            </Link>
          </div>
          <div className="space-y-2">
            {alerts.slice(0, 5).map((a) => (
              <Link
                key={a.id}
                href={`/clients?focus=${a.clientId}`}
                className="flex items-center gap-3 rounded-xl border border-surface-border bg-surface-muted/40 px-3 py-2.5 transition hover:border-[color:var(--brand)] hover:bg-surface-muted"
              >
                <span
                  className={`h-2 w-2 shrink-0 rounded-full ${
                    a.severity === "danger"
                      ? "bg-rose-500"
                      : a.severity === "warning"
                      ? "bg-amber-500"
                      : "bg-blue-500"
                  }`}
                />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-semibold">{a.title}</p>
                  <p className="truncate text-xs text-content-muted">
                    {a.description}
                  </p>
                </div>
              </Link>
            ))}
            {alerts.length === 0 && (
              <p className="py-6 text-center text-sm text-content-muted">
                لا توجد تنبيهات حالياً 🎉
              </p>
            )}
          </div>
        </div>
      </div>

      {/* متابعات اليوم */}
      <div className="mt-6 card p-5">
        <div className="mb-4 flex items-center justify-between">
          <h3 className="text-sm font-bold">العملاء المطلوب متابعتهم اليوم</h3>
          <Link
            href="/smart/today"
            className="flex items-center gap-1 text-xs font-semibold text-brand"
          >
            عرض الصفحة <ArrowLeft size={14} />
          </Link>
        </div>
        {todayList.length === 0 ? (
          <p className="py-6 text-center text-sm text-content-muted">
            لا توجد متابعات مطلوبة اليوم ✅
          </p>
        ) : (
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {todayList.map((c) => (
              <Link
                key={c.id}
                href={`/clients?focus=${c.id}`}
                className="block rounded-xl border border-surface-border bg-surface-muted/40 p-4 transition hover:border-[color:var(--brand)] hover:bg-surface-muted"
              >
                <div className="flex items-center justify-between">
                  <p className="font-semibold">{c.company}</p>
                  <Money value={c.monthlyFee} />
                </div>
                <p className="mt-1 text-xs text-content-muted">{c.contactName}</p>
                <div className="mt-3 flex items-center justify-between text-xs">
                  <span className="text-content-muted">
                    المتابعة: {formatDate(c.nextFollowUp)}
                  </span>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                      window.open(c.whatsappUrl, "_blank", "noopener,noreferrer");
                    }}
                    className="font-semibold text-emerald-500"
                  >
                    تواصل واتساب
                  </button>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
