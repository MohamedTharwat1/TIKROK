"use client";

import { Bell } from "lucide-react";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { useStore } from "@/lib/store";
import { computeAlerts } from "@/lib/notifications";
import { useHydrated } from "@/lib/useHydrated";
import { formatDate } from "@/lib/utils";

const sevDot: Record<string, string> = {
  danger: "bg-rose-500",
  warning: "bg-amber-500",
  info: "bg-blue-500",
};

export function NotificationBell() {
  const clients = useStore((s) => s.clients);
  const settings = useStore((s) => s.settings);
  const dismissed = useStore((s) => s.dismissedAlerts);
  const hydrated = useHydrated();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function onClick(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    }
    document.addEventListener("mousedown", onClick);
    return () => document.removeEventListener("mousedown", onClick);
  }, []);

  const alerts = hydrated
    ? computeAlerts(clients, settings).filter((a) => !dismissed.includes(a.id))
    : [];

  return (
    <div className="relative" ref={ref}>
      <button
        onClick={() => setOpen((o) => !o)}
        className="btn-ghost relative h-10 w-10 !px-0"
        aria-label="الإشعارات"
      >
        <Bell size={18} />
        {alerts.length > 0 && (
          <span className="absolute -left-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-rose-500 px-1 text-[10px] font-bold text-white">
            {alerts.length}
          </span>
        )}
      </button>

      {open && (
        <div className="absolute left-0 top-12 z-50 w-80 overflow-hidden rounded-2xl border border-surface-border bg-surface shadow-xl animate-in">
          <div className="flex items-center justify-between border-b border-surface-border px-4 py-3">
            <span className="text-sm font-bold">مركز الإشعارات</span>
            <span className="badge bg-brand-soft text-brand">{alerts.length}</span>
          </div>
          <div className="max-h-80 overflow-auto">
            {alerts.length === 0 && (
              <p className="px-4 py-8 text-center text-sm text-content-muted">
                لا توجد إشعارات جديدة 🎉
              </p>
            )}
            {alerts.slice(0, 8).map((a) => (
              <Link
                key={a.id}
                href={`/clients?focus=${a.clientId}`}
                onClick={() => setOpen(false)}
                className="flex items-start gap-3 border-b border-surface-border/60 px-4 py-3 transition hover:bg-surface-muted last:border-0"
              >
                <span
                  className={`mt-1.5 h-2 w-2 shrink-0 rounded-full ${sevDot[a.severity]}`}
                />
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold">{a.title}</p>
                  <p className="truncate text-xs text-content-muted">
                    {a.description}
                  </p>
                  <p className="mt-0.5 text-[11px] text-content-muted">
                    {formatDate(a.date)}
                  </p>
                </div>
              </Link>
            ))}
          </div>
          <Link
            href="/notifications"
            onClick={() => setOpen(false)}
            className="block border-t border-surface-border px-4 py-3 text-center text-sm font-semibold text-brand hover:bg-surface-muted"
          >
            عرض كل التنبيهات
          </Link>
        </div>
      )}
    </div>
  );
}
