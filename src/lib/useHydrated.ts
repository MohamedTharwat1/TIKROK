"use client";
import { useEffect, useState } from "react";

/** يمنع اختلاف الـ hydration عند قراءة بيانات localStorage عبر zustand */
export function useHydrated(): boolean {
  const [hydrated, setHydrated] = useState(false);
  useEffect(() => setHydrated(true), []);
  return hydrated;
}
