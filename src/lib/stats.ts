import { Client } from "./types";
import { daysUntil, PLATFORMS } from "./utils";
import {
  monthlyRecurringRevenue,
  overdueCount,
  overdueAmount,
  nextDueDate,
  collectedInMonth,
  monthKey,
  isMonthPaid,
} from "./billing";

export interface DashboardStats {
  total: number;
  paidThisMonth: number; // عملاء دُفع اشتراكهم هذا الشهر
  unpaidThisMonth: number; // عملاء لم يُحصّل اشتراكهم هذا الشهر
  latePayment: number; // عملاء لديهم اشتراك متأخر
  followToday: number;
  monthlyRevenue: number; // MRR — مجموع الاشتراكات الشهرية
  yearlyRevenue: number; // MRR × 12
  collectedThisMonth: number; // المحصّل فعلياً هذا الشهر
  overdueTotal: number; // إجمالي المبالغ المتأخرة
  newThisMonth: number;
  dueSoon: number; // مستحقو التحصيل خلال 7 أيام
}

export function computeStats(clients: Client[]): DashboardStats {
  const now = new Date();
  const mrr = monthlyRecurringRevenue(clients);

  const newThisMonth = clients.filter((c) => {
    const d = new Date(c.subscriptionStart);
    return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear();
  }).length;

  const paidThisMonth = clients.filter((c) => isMonthPaid(c)).length;

  return {
    total: clients.length,
    paidThisMonth,
    unpaidThisMonth: clients.length - paidThisMonth,
    latePayment: clients.filter((c) => overdueCount(c) > 0).length,
    followToday: clients.filter((c) => {
      const d = daysUntil(c.nextFollowUp);
      return d !== null && d <= 0;
    }).length,
    monthlyRevenue: Math.round(mrr),
    yearlyRevenue: Math.round(mrr * 12),
    collectedThisMonth: Math.round(collectedInMonth(clients, monthKey(now))),
    overdueTotal: Math.round(clients.reduce((s, c) => s + overdueAmount(c), 0)),
    newThisMonth,
    dueSoon: clients.filter((c) => {
      const d = daysUntil(nextDueDate(c));
      return d !== null && d >= 0 && d <= 7;
    }).length,
  };
}

const arMonths = [
  "يناير","فبراير","مارس","أبريل","مايو","يونيو",
  "يوليو","أغسطس","سبتمبر","أكتوبر","نوفمبر","ديسمبر",
];

/** بيانات آخر 6 أشهر: عملاء جدد + الإيراد المحصّل فعلياً */
export function monthlySeries(clients: Client[]) {
  const out: { month: string; عملاء: number; إيراد: number }[] = [];
  const now = new Date();
  for (let i = 5; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    const key = monthKey(d);
    const newCount = clients.filter((c) => {
      const s = new Date(c.subscriptionStart);
      return s.getMonth() === d.getMonth() && s.getFullYear() === d.getFullYear();
    }).length;
    out.push({
      month: arMonths[d.getMonth()],
      عملاء: newCount,
      إيراد: Math.round(collectedInMonth(clients, key)),
    });
  }
  return out;
}

export function platformSeries(clients: Client[]) {
  return PLATFORMS.map((p) => ({
    name: p,
    value: clients.filter((c) => c.platforms.includes(p)).length,
  })).filter((x) => x.value > 0);
}

/** الإيراد المحصّل حسب السنة */
export function yearlySeries(clients: Client[]) {
  const map = new Map<number, number>();
  clients.forEach((c) => {
    Object.entries(c.payments).forEach(([key, p]) => {
      if (p.status === "unpaid") return;
      const year = Number(key.split("-")[0]);
      const amount = p.status === "paid" ? c.monthlyFee : p.amount;
      map.set(year, (map.get(year) ?? 0) + amount);
    });
  });
  return Array.from(map.entries())
    .sort((a, b) => a[0] - b[0])
    .map(([year, إيراد]) => ({ year: String(year), إيراد: Math.round(إيراد) }));
}
