"use client";

import { ClientListView } from "@/components/ClientListView";
import { Client } from "@/lib/types";
import { daysUntil } from "@/lib/utils";
import { nextDueDate, overdueCount, isMonthPaid } from "@/lib/billing";

const segments: Record<
  string,
  { title: string; subtitle: string; filter: (c: Client) => boolean }
> = {
  today: {
    title: "متابعات اليوم",
    subtitle: "العملاء المطلوب متابعتهم اليوم أو المتأخرة متابعتهم",
    filter: (c) => {
      const d = daysUntil(c.nextFollowUp);
      return d !== null && d <= 0;
    },
  },
  expiring: {
    title: "تحصيلات هذا الأسبوع",
    subtitle: "العملاء المستحق تحصيل اشتراكهم خلال 7 أيام",
    filter: (c) => {
      const d = daysUntil(nextDueDate(c));
      return d !== null && d >= 0 && d <= 7;
    },
  },
  late: {
    title: "متأخرو الدفع",
    subtitle: "العملاء الذين تأخر تحصيل اشتراك شهر أو أكثر",
    filter: (c) => overdueCount(c) > 0,
  },
  paid: {
    title: "المدفوعون هذا الشهر",
    subtitle: "العملاء الذين تم تحصيل اشتراكهم لهذا الشهر",
    filter: (c) => isMonthPaid(c),
  },
  unpaid: {
    title: "غير المحصّلين هذا الشهر",
    subtitle: "العملاء الذين لم يُحصّل اشتراكهم لهذا الشهر بعد",
    filter: (c) => !isMonthPaid(c),
  },
};

export function SmartSegment({ segment }: { segment: string }) {
  const config = segments[segment];
  if (!config) {
    return (
      <p className="py-20 text-center text-content-muted">الصفحة غير موجودة</p>
    );
  }
  return (
    <ClientListView
      title={config.title}
      subtitle={config.subtitle}
      filter={config.filter}
    />
  );
}
