"use client";

import { X, CheckCircle2, CalendarClock } from "lucide-react";
import { Client, MonthPayment, PayState } from "@/lib/types";
import { useStore } from "@/lib/store";
import { Money } from "./ui";
import { formatDate } from "@/lib/utils";
import {
  dueMonthKeys,
  dueDateForMonth,
  monthLabel,
  overdueAmount,
  nextDueDate,
} from "@/lib/billing";

const nextState: Record<PayState, PayState> = {
  unpaid: "paid",
  paid: "partial",
  partial: "unpaid",
};

const payStyle: Record<PayState, string> = {
  paid: "bg-emerald-500/15 text-emerald-500 border-emerald-500/40",
  partial: "bg-blue-500/15 text-blue-500 border-blue-500/40",
  unpaid: "bg-surface-muted text-content-muted border-surface-border",
};
const payLabel: Record<PayState, string> = {
  paid: "مدفوع",
  partial: "جزئي",
  unpaid: "غير مدفوع",
};

export function PaymentsModal({
  client,
  onClose,
}: {
  client: Client;
  onClose: () => void;
}) {
  const setPayment = useStore((s) => s.setPayment);
  const collectPayment = useStore((s) => s.collectPayment);
  // نقرأ النسخة المحدثة من المتجر لإظهار التغييرات فوراً
  const live = useStore((s) => s.clients.find((c) => c.id === client.id)) ?? client;

  const keys = dueMonthKeys(live);
  const collected = Object.values(live.payments).reduce((sum, p) => {
    if (p.status === "unpaid") return sum;
    return sum + (p.status === "paid" ? live.monthlyFee : p.amount);
  }, 0);

  function cycle(key: string) {
    const cur: MonthPayment =
      live.payments[key] ?? { status: "unpaid", amount: 0, date: null };
    const ns = nextState[cur.status];
    const payment: MonthPayment =
      ns === "paid"
        ? { status: "paid", amount: live.monthlyFee, date: dueDateForMonth(live, key) }
        : ns === "partial"
        ? { status: "partial", amount: Math.round(live.monthlyFee / 2), date: dueDateForMonth(live, key) }
        : { status: "unpaid", amount: 0, date: null };
    setPayment(live.id, key, payment);
  }

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-black/60 p-4 backdrop-blur-sm">
      <div className="card my-8 w-full max-w-lg animate-in p-0">
        <div className="flex items-center justify-between border-b border-surface-border px-6 py-4">
          <div>
            <h2 className="text-lg font-bold">الدفعات الشهرية</h2>
            <p className="text-xs text-content-muted">
              {live.company} · <Money value={live.monthlyFee} /> / شهر
            </p>
          </div>
          <button onClick={onClose} aria-label="إغلاق">
            <X size={20} />
          </button>
        </div>

        <div className="grid grid-cols-2 gap-3 px-6 py-4">
          <div className="rounded-xl border border-surface-border bg-surface-muted/40 p-3 text-center">
            <p className="text-xs text-content-muted">إجمالي المحصّل</p>
            <p className="mt-1 flex items-center justify-center text-lg font-extrabold text-emerald-500">
              <Money value={collected} />
            </p>
          </div>
          <div className="rounded-xl border border-surface-border bg-surface-muted/40 p-3 text-center">
            <p className="text-xs text-content-muted">المتأخرات</p>
            <p className="mt-1 flex items-center justify-center text-lg font-extrabold text-rose-500">
              <Money value={overdueAmount(live)} />
            </p>
          </div>
        </div>

        {/* تسجيل التحصيل وتجديد الدورة */}
        <div className="mx-6 mb-4 rounded-xl border border-brand/30 bg-brand-soft p-3">
          <button
            onClick={() => collectPayment(live.id)}
            className="btn-brand w-full"
          >
            <CheckCircle2 size={18} /> تسجيل التحصيل وتجديد الدورة
          </button>
          <p className="mt-2 flex items-center justify-center gap-1.5 text-xs text-content-muted">
            <CalendarClock size={14} />
            التحصيل القادم: {formatDate(nextDueDate(live))} · يُسجَّل الشهر المستحق
            مدفوعاً وتنتقل المتابعة للشهر التالي
          </p>
        </div>

        <div className="max-h-[50vh] space-y-2 overflow-y-auto px-6 pb-4">
          {keys
            .slice()
            .reverse()
            .map((k) => {
              const p = live.payments[k] ?? { status: "unpaid" as PayState, amount: 0 };
              return (
                <div
                  key={k}
                  className="flex items-center justify-between gap-3 rounded-xl border border-surface-border px-4 py-2.5"
                >
                  <span className="text-sm font-semibold">{monthLabel(k)}</span>
                  <div className="flex items-center gap-2">
                    {p.status === "partial" && (
                      <span className="text-xs text-content-muted">
                        <Money value={p.amount} />
                      </span>
                    )}
                    <button
                      onClick={() => cycle(k)}
                      className={`rounded-lg border px-3 py-1.5 text-xs font-semibold transition ${payStyle[p.status]}`}
                    >
                      {payLabel[p.status]}
                    </button>
                  </div>
                </div>
              );
            })}
        </div>

        <div className="border-t border-surface-border px-6 py-3 text-center text-xs text-content-muted">
          اضغط على الحالة للتبديل: غير مدفوع ← مدفوع ← جزئي
        </div>
      </div>
    </div>
  );
}
