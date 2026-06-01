"use client";

import { create } from "zustand";
import { Client, MonthPayment, Settings } from "./types";
import { uid } from "./utils";
import { dueMonthKeys, dueDateForMonth, monthKey } from "./billing";
import {
  apiLogin,
  apiLoad,
  apiSave,
  getToken,
  setToken,
  clearToken,
} from "./api";

const defaultSettings: Settings = {
  brandColor: "#16a34a",
  logoText: "Mohamed Tharwat",
  autoBackup: true,
  notifyFollowUps: true,
  notifyPackages: true,
  notifyPayments: true,
  desktopNotifications: false,
};

interface StoreState {
  clients: Client[];
  settings: Settings;
  dismissedAlerts: string[];
  authed: boolean; // مسجّل الدخول
  booted: boolean; // اكتمل فحص الجلسة الأولي
  loaded: boolean; // تم تحميل البيانات من السيرفر
  saving: boolean; // جارٍ الحفظ
  addClient: (c: Omit<Client, "id" | "createdAt">) => void;
  updateClient: (id: string, patch: Partial<Client>) => void;
  deleteClient: (id: string) => void;
  setClients: (clients: Client[]) => void;
  setPayment: (id: string, monthKey: string, payment: MonthPayment) => void;
  collectPayment: (id: string) => void;
  updateSettings: (patch: Partial<Settings>) => void;
  dismissAlert: (id: string) => void;
  clearDismissed: () => void;
  login: (username: string, password: string) => Promise<boolean>;
  logout: () => void;
  initAuth: () => Promise<void>;
}

// حفظ مؤجَّل إلى السيرفر بعد كل تعديل
let saveTimer: ReturnType<typeof setTimeout> | null = null;
function scheduleSave() {
  if (saveTimer) clearTimeout(saveTimer);
  saveTimer = setTimeout(async () => {
    const s = useStore.getState();
    const token = getToken();
    if (!s.authed || !token) return;
    useStore.setState({ saving: true });
    await apiSave(token, {
      clients: s.clients,
      settings: s.settings,
      dismissedAlerts: s.dismissedAlerts,
    });
    useStore.setState({ saving: false });
  }, 700);
}

export const useStore = create<StoreState>()((set) => ({
  clients: [],
  settings: defaultSettings,
  dismissedAlerts: [],
  authed: false,
  booted: false,
  loaded: false,
  saving: false,

  login: async (username, password) => {
    const token = await apiLogin(username, password);
    if (!token) return false;
    setToken(token);
    set({ authed: true });
    const data = await apiLoad(token);
    if (data) {
      set({
        clients: data.clients ?? [],
        settings: { ...defaultSettings, ...(data.settings ?? {}) },
        dismissedAlerts: data.dismissedAlerts ?? [],
        loaded: true,
      });
    } else {
      set({ loaded: true });
    }
    return true;
  },

  logout: () => {
    clearToken();
    set({
      authed: false,
      loaded: false,
      clients: [],
      dismissedAlerts: [],
    });
  },

  initAuth: async () => {
    const token = getToken();
    if (!token) {
      set({ booted: true });
      return;
    }
    const data = await apiLoad(token);
    if (!data) {
      // توكن منتهٍ/غير صالح
      clearToken();
      set({ authed: false, booted: true });
      return;
    }
    set({
      authed: true,
      clients: data.clients ?? [],
      settings: { ...defaultSettings, ...(data.settings ?? {}) },
      dismissedAlerts: data.dismissedAlerts ?? [],
      loaded: true,
      booted: true,
    });
  },

  addClient: (c) => {
    set((s) => ({
      clients: [
        { ...c, id: uid(), createdAt: new Date().toISOString().slice(0, 10) },
        ...s.clients,
      ],
    }));
    scheduleSave();
  },

  updateClient: (id, patch) => {
    set((s) => ({
      clients: s.clients.map((c) => (c.id === id ? { ...c, ...patch } : c)),
    }));
    scheduleSave();
  },

  deleteClient: (id) => {
    set((s) => ({ clients: s.clients.filter((c) => c.id !== id) }));
    scheduleSave();
  },

  setClients: (clients) => {
    set({ clients });
    scheduleSave();
  },

  setPayment: (id, monthKey, payment) => {
    set((s) => ({
      clients: s.clients.map((c) =>
        c.id === id
          ? { ...c, payments: { ...c.payments, [monthKey]: payment } }
          : c
      ),
    }));
    scheduleSave();
  },

  // تسجيل تحصيل الدفعة المستحقة وتجديد الدورة للشهر التالي
  collectPayment: (id) => {
    set((s) => ({
      clients: s.clients.map((c) => {
        if (c.id !== id) return c;
        const ref = new Date();
        const due = dueMonthKeys(c, ref);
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
        const [ty, tm] = target.split("-").map(Number);
        const nextKey = monthKey(new Date(ty, tm, 1));
        const nextFollowUp = dueDateForMonth({ ...c, payments }, nextKey);
        return { ...c, payments, nextFollowUp };
      }),
    }));
    scheduleSave();
  },

  updateSettings: (patch) => {
    set((s) => ({ settings: { ...s.settings, ...patch } }));
    scheduleSave();
  },

  dismissAlert: (id) => {
    set((s) => ({ dismissedAlerts: [...s.dismissedAlerts, id] }));
    scheduleSave();
  },

  clearDismissed: () => {
    set({ dismissedAlerts: [] });
    scheduleSave();
  },
}));
