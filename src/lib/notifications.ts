import { AppAlert, Client, Settings } from "./types";
import { daysUntil, formatMoney } from "./utils";
import { nextDueDate, overdueAmount, overdueCount } from "./billing";

/** يحسب جميع التنبيهات من قائمة العملاء حسب إعدادات الإشعارات */
export function computeAlerts(clients: Client[], settings: Settings): AppAlert[] {
  const alerts: AppAlert[] = [];

  for (const c of clients) {
    // متابعة اليوم / متأخرة
    if (settings.notifyFollowUps && c.nextFollowUp) {
      const d = daysUntil(c.nextFollowUp);
      if (d !== null && d <= 0) {
        alerts.push({
          id: `${c.id}-follow`,
          clientId: c.id,
          type: "follow-today",
          title: d === 0 ? "متابعة مطلوبة اليوم" : "متابعة متأخرة",
          description: `${c.company} — موعد المتابعة ${
            d === 0 ? "اليوم" : `متأخر ${Math.abs(d)} يوم`
          }`,
          severity: d === 0 ? "warning" : "danger",
          date: c.nextFollowUp,
        });
      }
    }

    // قرب موعد التحصيل الشهري
    if (settings.notifyPackages) {
      const due = nextDueDate(c);
      const d = daysUntil(due);
      if (d === 0) {
        alerts.push(bill(c, "billing-today", "موعد تحصيل الاشتراك اليوم", "warning", due));
      } else if (d !== null && d > 0 && d <= 3) {
        alerts.push(
          bill(c, "billing-3", `تحصيل الاشتراك خلال ${d} ${d === 1 ? "يوم" : "أيام"}`, "info", due)
        );
      }
    }

    // دفعات شهرية متأخرة
    if (settings.notifyPayments) {
      const count = overdueCount(c);
      if (count > 0) {
        alerts.push({
          id: `${c.id}-pay`,
          clientId: c.id,
          type: "payment-late",
          title: `اشتراك متأخر (${count} ${count === 1 ? "شهر" : "أشهر"})`,
          description: `${c.company} — إجمالي المتأخر ${formatMoney(overdueAmount(c))}`,
          severity: "danger",
          date: nextDueDate(c) ?? c.subscriptionStart,
        });
      }
    }
  }

  const order = { danger: 0, warning: 1, info: 2 } as const;
  return alerts.sort((a, b) => order[a.severity] - order[b.severity]);
}

function bill(
  c: Client,
  type: AppAlert["type"],
  title: string,
  severity: AppAlert["severity"],
  date: string | null
): AppAlert {
  return {
    id: `${c.id}-${type}`,
    clientId: c.id,
    type,
    title,
    description: `${c.company} — ${c.platforms.join("، ")} · ${formatMoney(c.monthlyFee)}/شهر`,
    severity,
    date: date ?? c.subscriptionStart,
  };
}
