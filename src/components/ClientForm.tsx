"use client";

import { useState } from "react";
import { X } from "lucide-react";
import { Client, MonthPayment, PayState, Platform } from "@/lib/types";
import { useStore } from "@/lib/store";
import { PLATFORMS, uid, formatMoney, cn } from "@/lib/utils";
import { dueMonthKeys, dueDateForMonth, monthLabel } from "@/lib/billing";
import { PlatformIcon } from "./ui";

type Draft = Omit<Client, "id" | "createdAt">;

function emptyDraft(): Draft {
  const today = new Date().toISOString().slice(0, 10);
  return {
    company: "",
    contactName: "",
    whatsapp: "",
    platforms: ["Meta"],
    subscriptionStart: today,
    monthlyFee: 500,
    payments: {},
    lastFollowUp: null,
    nextFollowUp: null,
    notes: "",
    attachments: [],
    whatsappUrl: "",
  };
}

const nextState: Record<PayState, PayState> = {
  unpaid: "paid",
  paid: "partial",
  partial: "unpaid",
};

export function ClientForm({
  client,
  onClose,
}: {
  client: Client | null;
  onClose: () => void;
}) {
  const addClient = useStore((s) => s.addClient);
  const updateClient = useStore((s) => s.updateClient);
  const [d, setD] = useState<Draft>(client ? { ...client } : emptyDraft());

  function set<K extends keyof Draft>(key: K, value: Draft[K]) {
    setD((prev) => ({ ...prev, [key]: value }));
  }

  function togglePlatform(p: Platform) {
    setD((prev) => {
      const has = prev.platforms.includes(p);
      // لا يُسمح بإزالة آخر منصة
      if (has && prev.platforms.length === 1) return prev;
      return {
        ...prev,
        platforms: has
          ? prev.platforms.filter((x) => x !== p)
          : [...prev.platforms, p],
      };
    });
  }

  function submit(e: React.FormEvent) {
    e.preventDefault();
    const payload: Draft = {
      ...d,
      whatsappUrl: d.whatsapp
        ? `https://wa.me/${d.whatsapp.replace(/[^0-9]/g, "")}`
        : "",
    };
    if (client) updateClient(client.id, payload);
    else addClient(payload);
    onClose();
  }

  function onFiles(e: React.ChangeEvent<HTMLInputElement>) {
    const files = Array.from(e.target.files ?? []);
    set("attachments", [
      ...d.attachments,
      ...files.map((f) => ({ id: uid(), name: f.name })),
    ]);
  }

  function cyclePayment(key: string) {
    const cur: MonthPayment =
      d.payments[key] ?? { status: "unpaid", amount: 0, date: null };
    const ns = nextState[cur.status];
    const pseudo = { ...d } as Client;
    const payment: MonthPayment =
      ns === "paid"
        ? { status: "paid", amount: d.monthlyFee, date: dueDateForMonth(pseudo, key) }
        : ns === "partial"
        ? { status: "partial", amount: Math.round(d.monthlyFee / 2), date: dueDateForMonth(pseudo, key) }
        : { status: "unpaid", amount: 0, date: null };
    set("payments", { ...d.payments, [key]: payment });
  }

  // أشهر الاستحقاق لعرض شبكة الدفعات
  const dueKeys = d.subscriptionStart
    ? dueMonthKeys({ ...d } as Client)
    : [];

  const payStyle: Record<PayState, string> = {
    paid: "bg-emerald-500/20 text-emerald-500 border-emerald-500/40",
    partial: "bg-blue-500/20 text-blue-500 border-blue-500/40",
    unpaid: "bg-surface-muted text-content-muted border-surface-border",
  };
  const payLabel: Record<PayState, string> = {
    paid: "مدفوع",
    partial: "جزئي",
    unpaid: "غير مدفوع",
  };

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-black/60 p-4 backdrop-blur-sm">
      <form onSubmit={submit} className="card my-8 w-full max-w-2xl animate-in p-0">
        <div className="flex items-center justify-between border-b border-surface-border px-6 py-4">
          <h2 className="text-lg font-bold">
            {client ? "تعديل بيانات العميل" : "إضافة عميل جديد"}
          </h2>
          <button type="button" onClick={onClose} aria-label="إغلاق">
            <X size={20} />
          </button>
        </div>

        <div className="grid max-h-[70vh] grid-cols-1 gap-4 overflow-y-auto px-6 py-5 sm:grid-cols-2">
          <Field label="اسم الشركة *">
            <input required className="input" value={d.company} onChange={(e) => set("company", e.target.value)} />
          </Field>
          <Field label="اسم المسؤول">
            <input className="input" value={d.contactName} onChange={(e) => set("contactName", e.target.value)} />
          </Field>
          <Field label="رقم الواتساب">
            <input dir="ltr" className="input text-right" value={d.whatsapp} onChange={(e) => set("whatsapp", e.target.value)} />
          </Field>
          <Field label="المنصات الإعلانية (اختر واحدة أو أكثر)" full>
            <div className="flex flex-wrap gap-2">
              {PLATFORMS.map((p) => {
                const active = d.platforms.includes(p);
                return (
                  <button
                    key={p}
                    type="button"
                    onClick={() => togglePlatform(p)}
                    className={cn(
                      "flex items-center gap-1.5 rounded-xl border px-3 py-2 text-sm font-semibold transition",
                      active
                        ? "border-[color:var(--brand)] bg-brand-soft text-brand"
                        : "border-surface-border bg-surface text-content-muted hover:bg-surface-muted"
                    )}
                  >
                    <PlatformIcon value={p} /> {p}
                  </button>
                );
              })}
            </div>
          </Field>
          <Field label="تاريخ بدء الاشتراك (يحدد يوم التحصيل)">
            <input type="date" className="input" value={d.subscriptionStart} onChange={(e) => set("subscriptionStart", e.target.value)} />
          </Field>
          <Field label="الاشتراك الشهري (ريال)">
            <input type="number" min={0} className="input" value={d.monthlyFee} onChange={(e) => set("monthlyFee", Number(e.target.value))} />
          </Field>
          <Field label="تاريخ آخر متابعة">
            <input type="date" className="input" value={d.lastFollowUp ?? ""} onChange={(e) => set("lastFollowUp", e.target.value || null)} />
          </Field>
          <Field label="تاريخ المتابعة القادمة">
            <input type="date" className="input" value={d.nextFollowUp ?? ""} onChange={(e) => set("nextFollowUp", e.target.value || null)} />
          </Field>

          {/* شبكة الدفعات الشهرية */}
          {dueKeys.length > 0 && (
            <div className="sm:col-span-2">
              <label className="label">
                سجل الدفعات الشهرية (اضغط على الشهر لتغيير حالته)
              </label>
              <div className="flex flex-wrap gap-2 rounded-xl border border-surface-border bg-surface-muted/40 p-3">
                {dueKeys.map((k) => {
                  const p = d.payments[k] ?? { status: "unpaid" as PayState, amount: 0 };
                  return (
                    <button
                      key={k}
                      type="button"
                      onClick={() => cyclePayment(k)}
                      className={`rounded-lg border px-2.5 py-1.5 text-xs font-semibold transition ${payStyle[p.status]}`}
                      title={p.status === "partial" ? `جزئي: ${formatMoney(p.amount)}` : payLabel[p.status]}
                    >
                      {monthLabel(k)} · {payLabel[p.status]}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          <Field label="ملاحظات" full>
            <textarea rows={3} className="input resize-none" value={d.notes} onChange={(e) => set("notes", e.target.value)} />
          </Field>

          <Field label="ملفات مرفقة" full>
            <input type="file" multiple className="input" onChange={onFiles} />
            {d.attachments.length > 0 && (
              <div className="mt-2 flex flex-wrap gap-2">
                {d.attachments.map((a) => (
                  <span key={a.id} className="badge bg-surface-muted text-content-muted">
                    📎 {a.name}
                  </span>
                ))}
              </div>
            )}
          </Field>
        </div>

        <div className="flex items-center justify-end gap-2 border-t border-surface-border px-6 py-4">
          <button type="button" className="btn-ghost" onClick={onClose}>
            إلغاء
          </button>
          <button type="submit" className="btn-brand">
            {client ? "حفظ التعديلات" : "إضافة العميل"}
          </button>
        </div>
      </form>
    </div>
  );
}

function Field({
  label,
  children,
  full,
}: {
  label: string;
  children: React.ReactNode;
  full?: boolean;
}) {
  return (
    <div className={full ? "sm:col-span-2" : ""}>
      <label className="label">{label}</label>
      {children}
    </div>
  );
}
