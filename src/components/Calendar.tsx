"use client";

import { useMemo, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { useStore } from "@/lib/store";
import { useHydrated } from "@/lib/useHydrated";
import { cn } from "@/lib/utils";
import { dueDateForMonth, monthKey } from "@/lib/billing";

const WEEKDAYS = ["السبت", "الأحد", "الإثنين", "الثلاثاء", "الأربعاء", "الخميس", "الجمعة"];
const MONTHS = [
  "يناير","فبراير","مارس","أبريل","مايو","يونيو",
  "يوليو","أغسطس","سبتمبر","أكتوبر","نوفمبر","ديسمبر",
];

interface CalEvent {
  clientId: string;
  label: string;
  kind: "follow" | "billing";
}

function isoOf(y: number, m: number, day: number): string {
  const dd = String(day).padStart(2, "0");
  const mm = String(m + 1).padStart(2, "0");
  return `${y}-${mm}-${dd}`;
}

export function Calendar() {
  const clients = useStore((s) => s.clients);
  const updateClient = useStore((s) => s.updateClient);
  const hydrated = useHydrated();

  const today = new Date();
  const [view, setView] = useState({ y: today.getFullYear(), m: today.getMonth() });
  const [dragged, setDragged] = useState<CalEvent | null>(null);
  const [over, setOver] = useState<string | null>(null);

  const eventsByDay = useMemo(() => {
    const map = new Map<string, CalEvent[]>();
    if (!hydrated) return map;
    const push = (k: string, ev: CalEvent) => {
      const arr = map.get(k) ?? [];
      arr.push(ev);
      map.set(k, arr);
    };
    // أشهر التحصيل للشهر المعروض والمجاور (لتغطية خلايا الحواف)
    const billingMonths = [-1, 0, 1].map((off) =>
      monthKey(new Date(view.y, view.m + off, 1))
    );
    for (const c of clients) {
      if (c.nextFollowUp) {
        push(c.nextFollowUp.slice(0, 10), {
          clientId: c.id,
          label: c.company,
          kind: "follow",
        });
      }
      for (const mk of billingMonths) {
        push(dueDateForMonth(c, mk), {
          clientId: c.id,
          label: c.company,
          kind: "billing",
        });
      }
    }
    return map;
  }, [clients, hydrated, view]);

  const { y, m } = view;
  const first = new Date(y, m, 1);
  const startCol = (first.getDay() - 6 + 7) % 7; // الأسبوع يبدأ السبت
  const daysInMonth = new Date(y, m + 1, 0).getDate();
  const cells: (number | null)[] = [
    ...Array(startCol).fill(null),
    ...Array.from({ length: daysInMonth }, (_, i) => i + 1),
  ];
  while (cells.length % 7 !== 0) cells.push(null);

  const todayISO = isoOf(today.getFullYear(), today.getMonth(), today.getDate());

  function move(delta: number) {
    setView((v) => {
      const d = new Date(v.y, v.m + delta, 1);
      return { y: d.getFullYear(), m: d.getMonth() };
    });
  }

  function onDrop(dayISO: string) {
    if (dragged && dragged.kind === "follow") {
      updateClient(dragged.clientId, { nextFollowUp: dayISO });
    }
    setDragged(null);
    setOver(null);
  }

  return (
    <div className="card p-4 sm:p-5">
      <div className="mb-4 flex items-center justify-between">
        <h3 className="text-lg font-bold">
          {MONTHS[m]} {y}
        </h3>
        <div className="flex items-center gap-2">
          <button
            className="btn-ghost text-xs"
            onClick={() => setView({ y: today.getFullYear(), m: today.getMonth() })}
          >
            اليوم
          </button>
          <button className="btn-ghost h-9 w-9 !px-0" onClick={() => move(-1)} aria-label="السابق">
            <ChevronRight size={18} />
          </button>
          <button className="btn-ghost h-9 w-9 !px-0" onClick={() => move(1)} aria-label="التالي">
            <ChevronLeft size={18} />
          </button>
        </div>
      </div>

      <div className="mb-2 grid grid-cols-7 gap-1 text-center text-xs font-bold text-content-muted">
        {WEEKDAYS.map((d) => (
          <div key={d} className="py-1">{d}</div>
        ))}
      </div>

      <div className="grid grid-cols-7 gap-1">
        {cells.map((day, i) => {
          if (day === null) return <div key={i} className="min-h-24 rounded-lg" />;
          const dISO = isoOf(y, m, day);
          const evs = eventsByDay.get(dISO) ?? [];
          const isToday = dISO === todayISO;
          return (
            <div
              key={i}
              onDragOver={(e) => {
                e.preventDefault();
                setOver(dISO);
              }}
              onDragLeave={() => setOver((o) => (o === dISO ? null : o))}
              onDrop={() => onDrop(dISO)}
              className={cn(
                "min-h-24 rounded-lg border p-1.5 transition",
                isToday ? "border-brand bg-brand-soft" : "border-surface-border bg-surface-muted/30",
                over === dISO && "ring-2 ring-brand"
              )}
            >
              <div
                className={cn(
                  "mb-1 text-center text-xs font-bold",
                  isToday ? "text-brand" : "text-content-muted"
                )}
              >
                {day}
              </div>
              <div className="space-y-1">
                {evs.map((ev, idx) => (
                  <div
                    key={idx}
                    draggable={ev.kind === "follow"}
                    onDragStart={() => ev.kind === "follow" && setDragged(ev)}
                    title={
                      ev.kind === "follow"
                        ? "متابعة (اسحب لتغيير الموعد)"
                        : "موعد تحصيل الاشتراك"
                    }
                    className={cn(
                      "truncate rounded-md px-1.5 py-1 text-[10px] font-semibold",
                      ev.kind === "follow"
                        ? "cursor-grab bg-amber-500/20 text-amber-600 active:cursor-grabbing dark:text-amber-400"
                        : "bg-emerald-500/20 text-emerald-600 dark:text-emerald-400"
                    )}
                  >
                    {ev.kind === "follow" ? "📌" : "💰"} {ev.label}
                  </div>
                ))}
              </div>
            </div>
          );
        })}
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-4 border-t border-surface-border pt-3 text-xs text-content-muted">
        <span className="flex items-center gap-1.5">
          <span className="h-3 w-3 rounded bg-amber-500/40" /> موعد متابعة
        </span>
        <span className="flex items-center gap-1.5">
          <span className="h-3 w-3 rounded bg-emerald-500/40" /> موعد تحصيل اشتراك
        </span>
        <span className="mr-auto">💡 اسحب أي موعد متابعة وأفلته على يوم آخر لتعديله</span>
      </div>
    </div>
  );
}
