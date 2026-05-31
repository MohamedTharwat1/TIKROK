"use client";

import { Client, Settings } from "./types";

/**
 * عنوان الواجهة الخلفية (PHP على Hostinger).
 * افتراضياً "/api" أي نفس نطاق الموقع (يُرفع الموقع وملفات api معاً).
 * يمكن تغييره عبر متغيّر البيئة NEXT_PUBLIC_API_BASE.
 */
export const API_BASE = process.env.NEXT_PUBLIC_API_BASE || "/api";

const TOKEN_KEY = "crm-token";

export function getToken(): string | null {
  if (typeof window === "undefined") return null;
  return localStorage.getItem(TOKEN_KEY);
}
export function setToken(t: string): void {
  localStorage.setItem(TOKEN_KEY, t);
}
export function clearToken(): void {
  localStorage.removeItem(TOKEN_KEY);
}

export interface ServerState {
  clients: Client[];
  settings: Settings | null;
  dismissedAlerts: string[];
}

/** تسجيل الدخول — يعيد التوكن أو null */
export async function apiLogin(
  username: string,
  password: string
): Promise<string | null> {
  try {
    const r = await fetch(`${API_BASE}/login.php`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ username, password }),
    });
    if (!r.ok) return null;
    const d = await r.json();
    return typeof d?.token === "string" ? d.token : null;
  } catch {
    return null;
  }
}

/** جلب البيانات من السيرفر — null عند الفشل أو انتهاء الصلاحية */
export async function apiLoad(token: string): Promise<ServerState | null> {
  try {
    const r = await fetch(`${API_BASE}/data.php`, {
      headers: { "X-Auth-Token": token },
    });
    if (!r.ok) return null;
    return (await r.json()) as ServerState;
  } catch {
    return null;
  }
}

/** حفظ البيانات على السيرفر */
export async function apiSave(
  token: string,
  payload: ServerState
): Promise<boolean> {
  try {
    const r = await fetch(`${API_BASE}/data.php`, {
      method: "POST",
      headers: { "Content-Type": "application/json", "X-Auth-Token": token },
      body: JSON.stringify(payload),
    });
    return r.ok;
  } catch {
    return false;
  }
}
