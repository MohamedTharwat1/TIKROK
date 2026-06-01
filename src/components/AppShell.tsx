"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import {
  LayoutDashboard,
  Users,
  CalendarDays,
  Bell,
  BarChart3,
  Settings,
  Menu,
  X,
  CalendarClock,
  AlarmClock,
  Wallet,
  CheckCircle2,
  CircleDashed,
  Megaphone,
  LogOut,
} from "lucide-react";
import { ThemeToggle } from "./ThemeToggle";
import { NotificationBell } from "./NotificationBell";
import { LoginScreen } from "./LoginScreen";
import { DesktopNotifier } from "./DesktopNotifier";
import { useStore } from "@/lib/store";
import { cn } from "@/lib/utils";

const mainNav = [
  { href: "/", label: "لوحة التحكم", icon: LayoutDashboard },
  { href: "/clients", label: "قاعدة العملاء", icon: Users },
  { href: "/calendar", label: "تقويم المتابعات", icon: CalendarDays },
  { href: "/notifications", label: "مركز التنبيهات", icon: Bell },
  { href: "/reports", label: "التقارير والرسوم", icon: BarChart3 },
];

const smartNav = [
  { href: "/smart/today", label: "متابعات اليوم", icon: AlarmClock },
  { href: "/smart/expiring", label: "تحصيلات هذا الأسبوع", icon: CalendarClock },
  { href: "/smart/late", label: "متأخرو الدفع", icon: Wallet },
  { href: "/smart/paid", label: "المدفوعون هذا الشهر", icon: CheckCircle2 },
  { href: "/smart/unpaid", label: "غير المحصّلين", icon: CircleDashed },
];

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const logoText = useStore((s) => s.settings.logoText);
  const logoDataUrl = useStore((s) => s.settings.logoDataUrl);
  const authed = useStore((s) => s.authed);
  const booted = useStore((s) => s.booted);
  const logout = useStore((s) => s.logout);

  // قبل اكتمال فحص الجلسة: لا نعرض شيئاً لتفادي وميض الواجهة
  if (!booted) return <div className="min-h-screen bg-surface-muted" />;

  // بوابة الدخول
  if (!authed) return <LoginScreen />;

  function NavLink({
    href,
    label,
    icon: Icon,
  }: {
    href: string;
    label: string;
    icon: typeof Users;
  }) {
    const active = href === "/" ? pathname === "/" : pathname.startsWith(href);
    return (
      <Link
        href={href}
        onClick={() => setOpen(false)}
        className={cn(
          "flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition",
          active
            ? "bg-brand-soft text-brand"
            : "text-content-muted hover:bg-surface-muted hover:text-content"
        )}
      >
        <Icon size={18} />
        <span>{label}</span>
      </Link>
    );
  }

  return (
    <div className="flex min-h-screen">
      <DesktopNotifier />
      {/* خلفية للجوال */}
      {open && (
        <div
          className="fixed inset-0 z-30 bg-black/50 lg:hidden"
          onClick={() => setOpen(false)}
        />
      )}

      {/* الشريط الجانبي */}
      <aside
        className={cn(
          "fixed inset-y-0 right-0 z-40 flex w-72 flex-col border-l border-surface-border bg-surface transition-transform lg:static lg:translate-x-0",
          open ? "translate-x-0" : "translate-x-full"
        )}
      >
        <div className="flex items-center gap-3 border-b border-surface-border px-5 py-5">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-brand text-white">
            {logoDataUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={logoDataUrl} alt="logo" className="h-full w-full object-cover" />
            ) : (
              <Megaphone size={22} />
            )}
          </div>
          <div className="min-w-0">
            <p className="truncate text-sm font-extrabold leading-tight">
              لوحة عملاء الإعلانات
            </p>
            <p className="truncate text-xs text-content-muted">{logoText}</p>
          </div>
          <button
            className="mr-auto lg:hidden"
            onClick={() => setOpen(false)}
            aria-label="إغلاق"
          >
            <X size={20} />
          </button>
        </div>

        <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-4">
          {mainNav.map((n) => (
            <NavLink key={n.href} {...n} />
          ))}

          <p className="px-3 pb-1 pt-5 text-[11px] font-bold uppercase tracking-wide text-content-muted">
            الصفحات الذكية
          </p>
          {smartNav.map((n) => (
            <NavLink key={n.href} {...n} />
          ))}

          <p className="px-3 pb-1 pt-5 text-[11px] font-bold uppercase tracking-wide text-content-muted">
            النظام
          </p>
          <NavLink href="/settings" label="الإعدادات" icon={Settings} />
        </nav>

        <div className="border-t border-surface-border p-4 text-center text-xs text-content-muted">
          © {new Date().getFullYear()} Mohamed Tharwat
        </div>
      </aside>

      {/* المحتوى */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-20 flex items-center gap-3 border-b border-surface-border bg-surface/80 px-4 py-3 backdrop-blur lg:px-8">
          <button
            className="btn-ghost h-10 w-10 !px-0 lg:hidden"
            onClick={() => setOpen(true)}
            aria-label="القائمة"
          >
            <Menu size={18} />
          </button>
          <div className="hidden text-sm text-content-muted sm:block">
            مرحباً، نتمنى لك يوم متابعات موفّق 👋
          </div>
          <div className="mr-auto flex items-center gap-2">
            <NotificationBell />
            <ThemeToggle />
            <button
              onClick={logout}
              className="btn-ghost h-10 w-10 !px-0 text-rose-500"
              title="تسجيل الخروج"
              aria-label="تسجيل الخروج"
            >
              <LogOut size={18} />
            </button>
          </div>
        </header>

        <main className="flex-1 px-4 py-6 lg:px-8 lg:py-8">{children}</main>
      </div>
    </div>
  );
}
