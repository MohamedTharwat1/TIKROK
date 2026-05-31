"use client";

import Link from "next/link";
import { useState } from "react";
import { Check, Bell, Filter } from "lucide-react";
import { useStore } from "@/lib/store";
import { useHydrated } from "@/lib/useHydrated";
import { computeAlerts } from "@/lib/notifications";
import { AppAlert } from "@/lib/types";
import { PageHeader } from "@/components/ui";
import { cn, formatDate } from "@/lib/utils";

const sevMeta: Record<
  AppAlert["severity"],
  { ring: string; dot: string; label: string }
> = {
  danger: { ring: "border-rose-500/40", dot: "bg-rose-500", label: "عاجل" },
  warning: { ring: "border-amber-500/40", dot: "bg-amber-500", label: "تنبيه" },
  info: { ring: "border-blue-500/40", dot: "bg-blue-500", label: "معلومة" },
};

const typeLabels: Record<string, string> = {
  "follow-today": "متابعة",
  "package-7": "نهاية باقة",
  "package-3": "نهاية باقة",
  "package-today": "نهاية باقة",
  "payment-late": "دفع",
};

export default function NotificationsPage() {
  const clients = useStore((s) => s.clients);
  const settings = useStore((s) => s.settings);
  const dismissed = useStore((s) => s.dismissedAlerts);
  const dismissAlert = useStore((s) => s.dismissAlert);
  const clearDismissed = useStore((s) => s.clearDismissed);
  const hydrated = useHydrated();

  const [filter, setFilter] = useState<"all" | "danger" | "warning">("all");

  const all = hydrated ? computeAlerts(clients, settings) : [];
  const active = all.filter((a) => !dismissed.includes(a.id));
  const shown = active.filter((a) => filter === "all" || a.severity === filter);

  return (
    <div>
      <PageHeader
        title="مركز التنبيهات"
        subtitle={`${active.length} تنبيه نشط · يشمل المتابعات والباقات والمدفوعات`}
        actions={
          dismissed.length > 0 && (
            <button className="btn-ghost" onClick={clearDismissed}>
              استرجاع المقروءة ({dismissed.length})
            </button>
          )
        }
      />

      <div className="mb-5 flex flex-wrap items-center gap-2">
        <Filter size={16} className="text-content-muted" />
        {(["all", "danger", "warning"] as const).map((f) => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={cn(
              "rounded-full px-3 py-1.5 text-xs font-semibold transition",
              filter === f
                ? "bg-brand text-white"
                : "bg-surface text-content-muted hover:bg-surface-muted"
            )}
          >
            {f === "all" ? "الكل" : f === "danger" ? "العاجلة" : "التنبيهات"}
          </button>
        ))}
      </div>

      {shown.length === 0 ? (
        <div className="card flex flex-col items-center gap-2 py-20 text-center">
          <Bell size={40} className="text-content-muted" />
          <p className="text-sm text-content-muted">لا توجد تنبيهات 🎉</p>
        </div>
      ) : (
        <div className="space-y-3">
          {shown.map((a) => {
            const meta = sevMeta[a.severity];
            return (
              <div
                key={a.id}
                className={cn(
                  "card flex items-center gap-4 border-r-4 p-4",
                  meta.ring
                )}
              >
                <span className={cn("h-3 w-3 shrink-0 rounded-full", meta.dot)} />
                <Link
                  href={`/clients?focus=${a.clientId}`}
                  className="min-w-0 flex-1"
                >
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="font-bold">{a.title}</p>
                    <span className="badge bg-surface-muted text-content-muted">
                      {typeLabels[a.type]}
                    </span>
                  </div>
                  <p className="mt-0.5 text-sm text-content-muted">
                    {a.description}
                  </p>
                </Link>
                <span className="hidden text-xs text-content-muted sm:block">
                  {formatDate(a.date)}
                </span>
                <button
                  onClick={() => dismissAlert(a.id)}
                  className="btn-ghost h-9 w-9 shrink-0 !px-0"
                  title="تحديد كمقروء"
                >
                  <Check size={16} />
                </button>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
