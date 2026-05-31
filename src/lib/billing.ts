import { Client, MonthPayment, PaymentStatus } from "./types";

/** يوم التحصيل الشهري = نفس يوم بدء الاشتراك */
export function billingDay(c: Client): number {
  return new Date(c.subscriptionStart).getDate();
}

/** مفتاح الشهر "YYYY-MM" */
export function monthKey(d: Date): string {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
}

const AR_MONTHS = [
  "يناير","فبراير","مارس","أبريل","مايو","يونيو",
  "يوليو","أغسطس","سبتمبر","أكتوبر","نوفمبر","ديسمبر",
];

/** اسم الشهر بالعربية من مفتاح "YYYY-MM" */
export function monthLabel(key: string): string {
  const [y, m] = key.split("-").map(Number);
  return `${AR_MONTHS[m - 1]} ${y}`;
}

/** الأشهر المستحقة من بداية الاشتراك حتى الشهر الحالي (شاملاً) */
export function dueMonthKeys(c: Client, ref: Date = new Date()): string[] {
  const start = new Date(c.subscriptionStart);
  const keys: string[] = [];
  let y = start.getFullYear();
  let m = start.getMonth();
  const endY = ref.getFullYear();
  const endM = ref.getMonth();
  // حد أقصى 60 شهر كحماية
  for (let i = 0; i < 60; i++) {
    if (y > endY || (y === endY && m > endM)) break;
    keys.push(`${y}-${String(m + 1).padStart(2, "0")}`);
    m++;
    if (m > 11) {
      m = 0;
      y++;
    }
  }
  return keys;
}

/** تاريخ استحقاق التحصيل لشهر معيّن (يُقصّ يوم التحصيل لطول الشهر) */
export function dueDateForMonth(c: Client, key: string): string {
  const [y, m] = key.split("-").map(Number);
  const lastDay = new Date(y, m, 0).getDate();
  const day = Math.min(billingDay(c), lastDay);
  return `${y}-${String(m).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
}

/** دفعة شهر معيّن (الافتراضي: غير مدفوع) */
export function getPayment(c: Client, key: string): MonthPayment {
  return c.payments[key] ?? { status: "unpaid", amount: 0, date: null };
}

/** الأشهر المتأخرة: مرّ تاريخ استحقاقها ولم تُدفع بالكامل */
export function overdueMonthKeys(c: Client, ref: Date = new Date()): string[] {
  const today = ref.toISOString().slice(0, 10);
  return dueMonthKeys(c, ref).filter((k) => {
    const p = getPayment(c, k);
    if (p.status === "paid") return false;
    return dueDateForMonth(c, k) <= today;
  });
}

/** إجمالي المبلغ المتأخر (المتبقي من الأشهر المتأخرة) */
export function overdueAmount(c: Client, ref: Date = new Date()): number {
  return overdueMonthKeys(c, ref).reduce((sum, k) => {
    const p = getPayment(c, k);
    return sum + Math.max(0, c.monthlyFee - (p.status === "partial" ? p.amount : 0));
  }, 0);
}

/** عدد الأشهر المتأخرة */
export function overdueCount(c: Client, ref: Date = new Date()): number {
  return overdueMonthKeys(c, ref).length;
}

/** عدد أيام التأخير منذ أقدم موعد تحصيل فات ولم يُدفع */
export function daysOverdue(c: Client, ref: Date = new Date()): number {
  const overdue = overdueMonthKeys(c, ref);
  if (!overdue.length) return 0;
  const due = new Date(dueDateForMonth(c, overdue[0]));
  due.setHours(0, 0, 0, 0);
  const today = new Date(ref);
  today.setHours(0, 0, 0, 0);
  return Math.max(0, Math.round((today.getTime() - due.getTime()) / 86400000));
}

/** هل دُفع اشتراك الشهر الحالي بالكامل؟ */
export function isMonthPaid(c: Client, ref: Date = new Date()): boolean {
  return getPayment(c, monthKey(ref)).status === "paid";
}

/** موعد التحصيل القادم: أقرب شهر مستحق غير مدفوع، وإلا تحصيل الشهر التالي */
export function nextDueDate(c: Client, ref: Date = new Date()): string | null {
  const due = dueMonthKeys(c, ref);
  const unpaid = due.find((k) => getPayment(c, k).status !== "paid");
  if (unpaid) return dueDateForMonth(c, unpaid);
  // كل المستحق مدفوع → تحصيل الشهر التالي
  const next = new Date(ref.getFullYear(), ref.getMonth() + 1, 1);
  return dueDateForMonth(c, monthKey(next));
}

/** حالة الدفع المحسوبة من شبكة الأشهر */
export function computePaymentStatus(
  c: Client,
  ref: Date = new Date()
): PaymentStatus {
  const due = dueMonthKeys(c, ref);
  if (due.length === 0) return "لم يتم الدفع";
  const overdue = overdueMonthKeys(c, ref);
  if (overdue.length > 0) return "متأخر";
  const hasPartial = due.some((k) => getPayment(c, k).status === "partial");
  if (hasPartial) return "دفعة جزئية";
  const allPaid = due.every((k) => getPayment(c, k).status === "paid");
  return allPaid ? "تم الدفع" : "لم يتم الدفع";
}

/** إجمالي المحصّل خلال شهر معيّن عبر كل العملاء */
export function collectedInMonth(clients: Client[], key: string): number {
  return clients.reduce((sum, c) => {
    const p = c.payments[key];
    if (!p || p.status === "unpaid") return sum;
    return sum + (p.status === "paid" ? c.monthlyFee : p.amount);
  }, 0);
}

/** الإيراد الشهري المتكرر (MRR) = مجموع الاشتراكات الشهرية لكل العملاء */
export function monthlyRecurringRevenue(clients: Client[]): number {
  return clients.reduce((sum, c) => sum + c.monthlyFee, 0);
}

/** إجمالي كل ما تم تحصيله من جميع الأشهر */
export function totalCollected(clients: Client[]): number {
  return clients.reduce((sum, c) => {
    return (
      sum +
      Object.values(c.payments).reduce((s, p) => {
        if (p.status === "unpaid") return s;
        return s + (p.status === "paid" ? c.monthlyFee : p.amount);
      }, 0)
    );
  }, 0);
}
