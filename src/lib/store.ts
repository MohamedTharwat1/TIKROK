"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import { Client, MonthPayment, Settings } from "./types";
import { buildSeedClients } from "./seed";
import { uid } from "./utils";
import { dueMonthKeys, dueDateForMonth, monthKey } from "./billing";

const defaultSettings: Settings = {
  brandColor: "#16a34a",
  logoText: "Mohamed Tharwat",
  autoBackup: true,
  notifyFollowUps: true,
  notifyPackages: true,
  notifyPayments: true,
};

interface StoreState {
  clients: Client[];
  settings: Settings;
  dismissedAlerts: string[];
  seeded: boolean;
  addClient: (c: Omit<Client, "id" | "createdAt">) => void;
  updateClient: (id: string, patch: Partial<Client>) => void;
  deleteClient: (id: string) => void;
  setClients: (clients: Client[]) => void;
  setPayment: (id: string, monthKey: string, payment: MonthPayment) => void;
  collectPayment: (id: string) => void;
  updateSettings: (patch: Partial<Settings>) => void;
  dismissAlert: (id: string) => void;
  clearDismissed: () => void;
}

export const useStore = create<StoreState>()(
  persist(
    (set) => ({
      clients: buildSeedClients(),
      settings: defaultSettings,
      dismissedAlerts: [],
      seeded: true,

      addClient: (c) =>
        set((s) => ({
          clients: [
            { ...c, id: uid(), createdAt: new Date().toISOString().slice(0, 10) },
            ...s.clients,
          ],
        })),

      updateClient: (id, patch) =>
        set((s) => ({
          clients: s.clients.map((c) => (c.id === id ? { ...c, ...patch } : c)),
        })),

      deleteClient: (id) =>
        set((s) => ({ clients: s.clients.filter((c) => c.id !== id) })),

      setClients: (clients) => set({ clients }),

      setPayment: (id, monthKey, payment) =>
        set((s) => ({
          clients: s.clients.map((c) =>
            c.id === id
              ? { ...c, payments: { ...c.payments, [monthKey]: payment } }
              : c
          ),
        })),

      // تسجيل تحصيل الدفعة المستحقة وتجديد الدورة للشهر التالي
      collectPayment: (id) =>
        set((s) => ({
          clients: s.clients.map((c) => {
            if (c.id !== id) return c;
            const ref = new Date();
            const due = dueMonthKeys(c, ref);
            // أقدم شهر مستحق غير مدفوع، وإلا الشهر القادم (تحصيل مُقدَّم)
            let target = due.find(
              (k) => (c.payments[k]?.status ?? "unpaid") !== "paid"
            );
            if (!target) {
              target = monthKey(new Date(ref.getFullYear(), ref.getMonth() + 1, 1));
            }
            const today = ref.toISOString().slice(0, 10);
            const payments: Client["payments"] = {
              ...c.payments,
              [target]: { status: "paid", amount: c.monthlyFee, date: today },
            };
            // المتابعة القادمة = موعد تحصيل الشهر التالي للشهر المُحصَّل
            const [ty, tm] = target.split("-").map(Number);
            const nextKey = monthKey(new Date(ty, tm, 1));
            const nextFollowUp = dueDateForMonth({ ...c, payments }, nextKey);
            return { ...c, payments, nextFollowUp };
          }),
        })),

      updateSettings: (patch) =>
        set((s) => ({ settings: { ...s.settings, ...patch } })),

      dismissAlert: (id) =>
        set((s) => ({ dismissedAlerts: [...s.dismissedAlerts, id] })),

      clearDismissed: () => set({ dismissedAlerts: [] }),
    }),
    {
      name: "ads-crm-store",
      version: 3,
      migrate: (persisted, fromVersion) => {
        // الترقية من النموذج القديم (الباقات) → إعادة التهيئة
        if (fromVersion < 2) {
          return {
            clients: buildSeedClients(),
            settings: defaultSettings,
            dismissedAlerts: [],
            seeded: true,
          } as unknown as StoreState;
        }
        // 2 → 3: تحويل المنصة المفردة إلى قائمة منصات
        const p = persisted as { clients?: Array<Record<string, unknown>> };
        if (fromVersion < 3 && Array.isArray(p.clients)) {
          p.clients = p.clients.map((c) => ({
            ...c,
            platforms: Array.isArray(c.platforms)
              ? c.platforms
              : [c.platform ?? "Meta"],
          }));
        }
        return persisted as StoreState;
      },
    }
  )
);
