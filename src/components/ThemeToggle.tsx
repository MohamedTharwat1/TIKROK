"use client";

import { Moon, Sun } from "lucide-react";
import { useTheme } from "next-themes";
import { useHydrated } from "@/lib/useHydrated";

export function ThemeToggle() {
  const { theme, setTheme } = useTheme();
  const hydrated = useHydrated();
  const isDark = theme !== "light";

  return (
    <button
      onClick={() => setTheme(isDark ? "light" : "dark")}
      className="btn-ghost h-10 w-10 !px-0"
      title={isDark ? "الوضع الفاتح" : "الوضع الداكن"}
      aria-label="تبديل المظهر"
    >
      {hydrated && isDark ? <Sun size={18} /> : <Moon size={18} />}
    </button>
  );
}
