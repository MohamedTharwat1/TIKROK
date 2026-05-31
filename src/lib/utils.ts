import { PaymentStatus, Platform } from "./types";

/** اليوم الحالي بصيغة ISO (بدون وقت) */
export function todayISO(): string {
  return new Date().toISOString().slice(0, 10);
}

export function parseDate(iso: string | null): Date | null {
  if (!iso) return null;
  const d = new Date(iso);
  return isNaN(d.getTime()) ? null : d;
}

/** عدد الأيام بين اليوم وتاريخ معيّن (موجب = في المستقبل) */
export function daysUntil(iso: string | null): number | null {
  const d = parseDate(iso);
  if (!d) return null;
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  d.setHours(0, 0, 0, 0);
  return Math.round((d.getTime() - today.getTime()) / 86400000);
}

export function isSameDay(a: string | null, b: string | null): boolean {
  if (!a || !b) return false;
  return a.slice(0, 10) === b.slice(0, 10);
}

const arDate = new Intl.DateTimeFormat("ar-EG", {
  year: "numeric",
  month: "short",
  day: "numeric",
});

export function formatDate(iso: string | null): string {
  const d = parseDate(iso);
  if (!d) return "—";
  return arDate.format(d);
}

/**
 * نسخة نصية للمبالغ (للتنبيهات و PDF و tooltips) — تستخدم كلمة "ريال".
 * في الواجهة استخدم مكوّن <Money /> الذي يعرض رمز الريال السعودي الجديد.
 */
export function formatMoney(value: number): string {
  return `${formatNumber(value)} ريال`;
}

export function formatNumber(value: number): string {
  return new Intl.NumberFormat("ar-EG").format(value || 0);
}

export function uid(): string {
  return (
    Date.now().toString(36) + Math.random().toString(36).slice(2, 8)
  );
}

/* ألوان حالات الدفع */
export const paymentStyles: Record<PaymentStatus, string> = {
  "تم الدفع": "bg-emerald-500/15 text-emerald-500",
  "لم يتم الدفع": "bg-amber-500/15 text-amber-500",
  متأخر: "bg-rose-500/15 text-rose-500",
  "دفعة جزئية": "bg-blue-500/15 text-blue-500",
};

export const platformStyles: Record<Platform, string> = {
  TikTok: "bg-fuchsia-500/15 text-fuchsia-400",
  Meta: "bg-blue-500/15 text-blue-500",
  Google: "bg-orange-500/15 text-orange-500",
  Snapchat: "bg-yellow-400/15 text-yellow-500",
};

export const PAYMENT_STATUSES: PaymentStatus[] = [
  "تم الدفع",
  "لم يتم الدفع",
  "متأخر",
  "دفعة جزئية",
];

export const PLATFORMS: Platform[] = ["TikTok", "Meta", "Google", "Snapchat"];

export function cn(...classes: (string | false | null | undefined)[]): string {
  return classes.filter(Boolean).join(" ");
}
