"use client";

import { useEffect } from "react";
import { useStore } from "@/lib/store";
import { computeStats } from "@/lib/stats";
import { daysUntil } from "@/lib/utils";
import { nextDueDate } from "@/lib/billing";

const LAST_KEY = "notify-last-day";

/**
 * إشعارات سطح المكتب: يعرض ملخّصاً لما يحتاج اهتمامك
 * عند فتح النظام (مرة يومياً) ويعيد الفحص دورياً أثناء بقائه مفتوحاً.
 */
export function DesktopNotifier() {
  const clients = useStore((s) => s.clients);
  const settings = useStore((s) => s.settings);
  const loaded = useStore((s) => s.loaded);

  useEffect(() => {
    if (!settings.desktopNotifications || !loaded) return;
    if (typeof window === "undefined" || !("Notification" in window)) return;

    function check() {
      if (Notification.permission !== "granted") return;
      const today = new Date().toISOString().slice(0, 10);
      if (localStorage.getItem(LAST_KEY) === today) return; // مرة واحدة يومياً

      const s = computeStats(clients);
      // مستحق التحصيل اليوم تحديداً
      const dueToday = clients.filter((c) => daysUntil(nextDueDate(c)) === 0).length;

      const parts: string[] = [];
      if (s.followToday > 0) parts.push(`${s.followToday} متابعة اليوم`);
      if (dueToday > 0) parts.push(`${dueToday} تحصيل مستحق اليوم`);
      if (s.latePayment > 0) parts.push(`${s.latePayment} متأخر في الدفع`);

      if (parts.length === 0) return; // لا شيء يستحق التنبيه

      localStorage.setItem(LAST_KEY, today);
      const n = new Notification("لوحة عملاء الإعلانات 👋", {
        body: "يحتاج اهتمامك اليوم: " + parts.join(" · "),
        icon: "/favicon.ico",
        tag: "crm-daily",
      });
      n.onclick = () => {
        window.focus();
        n.close();
      };
    }

    // فحص بعد ثانية من التحميل + كل 3 ساعات أثناء بقاء النظام مفتوحاً
    const t = setTimeout(check, 1500);
    const i = setInterval(check, 3 * 60 * 60 * 1000);
    return () => {
      clearTimeout(t);
      clearInterval(i);
    };
  }, [clients, settings.desktopNotifications, loaded]);

  return null;
}
