"use client";

import { useEffect, useRef } from "react";
import { Pencil, Trash2, Wallet, CheckCircle2 } from "lucide-react";
import { Client } from "@/lib/types";
import { PaymentBadge, PlatformBadges, Money, WhatsAppIcon } from "./ui";
import { daysUntil, formatDate, formatNumber } from "@/lib/utils";
import { useStore } from "@/lib/store";
import {
  computePaymentStatus,
  nextDueDate,
  overdueAmount,
  overdueCount,
  daysOverdue,
  isMonthPaid,
} from "@/lib/billing";

/** صياغة عربية لعدد أيام التأخير */
function lateLabel(n: number): string {
  if (n === 1) return "متأخر منذ يوم";
  if (n === 2) return "متأخر منذ يومين";
  if (n <= 10) return `متأخر منذ ${formatNumber(n)} أيام`;
  return `متأخر منذ ${formatNumber(n)} يوماً`;
}

/** صياغة عربية لحالة المتابعة (n = أيام منذ موعد المتابعة، 0 = اليوم) */
function followLabel(n: number): string {
  if (n === 0) return "متابعة مطلوبة اليوم";
  if (n === 1) return "متابعة مطلوبة منذ يوم";
  if (n === 2) return "متابعة مطلوبة منذ يومين";
  if (n <= 10) return `متابعة مطلوبة منذ ${formatNumber(n)} أيام`;
  return `متابعة مطلوبة منذ ${formatNumber(n)} يوماً`;
}

export function ClientTable({
  clients,
  onEdit,
  onDelete,
  onPayments,
  focusId,
}: {
  clients: Client[];
  onEdit: (c: Client) => void;
  onDelete: (c: Client) => void;
  onPayments?: (c: Client) => void;
  focusId?: string | null;
}) {
  const collectPayment = useStore((s) => s.collectPayment);
  const focusRef = useRef<HTMLTableRowElement>(null);

  useEffect(() => {
    if (focusId && focusRef.current) {
      focusRef.current.scrollIntoView({ behavior: "smooth", block: "center" });
    }
  }, [focusId, clients]);

  return (
    <div className="card overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full min-w-[1050px] text-right text-sm">
          <thead>
            <tr className="border-b border-surface-border bg-surface-muted/60 text-xs text-content-muted">
              <Th>العميل</Th>
              <Th>المنصة</Th>
              <Th>الاشتراك الشهري</Th>
              <Th>التحصيل القادم</Th>
              <Th>حالة الدفع</Th>
              <Th>المتابعة القادمة</Th>
              <Th>روابط</Th>
              <Th>إجراءات</Th>
            </tr>
          </thead>
          <tbody>
            {clients.map((c) => {
              const due = nextDueDate(c);
              const dDue = daysUntil(due);
              const dNext = daysUntil(c.nextFollowUp);
              const overdue = overdueCount(c);
              const isFocused = focusId === c.id;
              return (
                <tr
                  key={c.id}
                  ref={isFocused ? focusRef : undefined}
                  className={`border-b border-surface-border/60 transition last:border-0 ${
                    isFocused
                      ? "bg-brand-soft ring-2 ring-inset ring-[color:var(--brand)]"
                      : "hover:bg-surface-muted/40"
                  }`}
                >
                  <td className="px-4 py-3">
                    <p className="font-semibold">{c.company}</p>
                    <p className="text-xs text-content-muted">{c.contactName}</p>
                  </td>
                  <td className="px-4 py-3">
                    <PlatformBadges values={c.platforms} />
                  </td>
                  <td className="px-4 py-3 font-semibold">
                    <Money value={c.monthlyFee} />
                    <p className="text-xs font-normal text-content-muted">شهرياً</p>
                  </td>
                  <td className="px-4 py-3">
                    <span>{formatDate(due)}</span>
                    {dDue !== null && dDue >= 0 && dDue <= 7 && (
                      <p className="text-xs font-semibold text-amber-500">
                        خلال {dDue} يوم
                      </p>
                    )}
                    {overdue > 0 && (
                      <>
                        <p className="flex items-center gap-1 text-xs font-semibold text-rose-500">
                          <Money value={overdueAmount(c)} />
                        </p>
                        <p className="text-[11px] font-semibold text-rose-400">
                          {lateLabel(daysOverdue(c))}
                        </p>
                      </>
                    )}
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex flex-col items-start gap-2">
                      <PaymentBadge value={computePaymentStatus(c)} />
                      {isMonthPaid(c) ? (
                        <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-500">
                          <CheckCircle2 size={14} /> حُصِّل هذا الشهر
                        </span>
                      ) : (
                        <button
                          onClick={() => collectPayment(c.id)}
                          className="inline-flex items-center gap-1 rounded-lg border border-emerald-500/40 bg-emerald-500/10 px-2.5 py-1 text-xs font-semibold text-emerald-500 transition hover:bg-emerald-500 hover:text-white"
                          title="تسجيل تحصيل الشهر الحالي وتجديد الدورة"
                        >
                          <CheckCircle2 size={14} /> تم التحصيل
                        </button>
                      )}
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <span>{formatDate(c.nextFollowUp)}</span>
                    {dNext !== null && dNext <= 0 && c.nextFollowUp && (
                      <span className="badge mt-1 bg-amber-500/15 text-amber-500">
                        {followLabel(-dNext)}
                      </span>
                    )}
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-1.5">
                      <IconLink href={c.whatsappUrl} title="واتساب" className="text-emerald-500">
                        <WhatsAppIcon size={17} />
                      </IconLink>
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-1">
                      {onPayments && (
                        <button
                          onClick={() => onPayments(c)}
                          className="rounded-lg p-2 text-content-muted transition hover:bg-emerald-500/15 hover:text-emerald-500"
                          title="الدفعات الشهرية"
                        >
                          <Wallet size={16} />
                        </button>
                      )}
                      <button
                        onClick={() => onEdit(c)}
                        className="rounded-lg p-2 text-content-muted transition hover:bg-blue-500/15 hover:text-blue-500"
                        title="تعديل"
                      >
                        <Pencil size={16} />
                      </button>
                      <button
                        onClick={() => onDelete(c)}
                        className="rounded-lg p-2 text-content-muted transition hover:bg-rose-500/15 hover:text-rose-500"
                        title="حذف"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      {clients.length === 0 && (
        <p className="py-12 text-center text-sm text-content-muted">
          لا توجد نتائج مطابقة
        </p>
      )}
    </div>
  );
}

function Th({ children }: { children: React.ReactNode }) {
  return <th className="whitespace-nowrap px-4 py-3 font-semibold">{children}</th>;
}

function IconLink({
  href,
  title,
  children,
  className,
}: {
  href: string;
  title: string;
  children: React.ReactNode;
  className?: string;
}) {
  if (!href) return null;
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      title={title}
      className={`rounded-lg p-1.5 text-content-muted transition hover:bg-surface-muted ${className ?? ""}`}
    >
      {children}
    </a>
  );
}
