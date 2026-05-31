"use client";

import Link from "next/link";
import { LucideIcon } from "lucide-react";
import { PaymentStatus, Platform } from "@/lib/types";
import {
  cn,
  formatNumber,
  paymentStyles,
  platformStyles,
} from "@/lib/utils";

/** أيقونة واتساب الرسمية */
export function WhatsAppIcon({ size = 16 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
    >
      <path d="M.057 24l1.687-6.163a11.867 11.867 0 0 1-1.587-5.945C.16 5.335 5.495 0 12.05 0a11.817 11.817 0 0 1 8.413 3.488 11.824 11.824 0 0 1 3.48 8.414c-.003 6.557-5.338 11.892-11.893 11.892a11.9 11.9 0 0 1-5.688-1.448L.057 24zm6.597-3.807c1.676.995 3.276 1.591 5.392 1.592 5.448 0 9.886-4.434 9.889-9.885.002-5.462-4.415-9.89-9.881-9.892-5.452 0-9.887 4.434-9.889 9.884-.001 2.225.651 3.891 1.746 5.634l-.999 3.648 3.742-.981zm11.387-5.464c-.074-.124-.272-.198-.57-.347-.297-.149-1.758-.868-2.031-.967-.272-.099-.47-.149-.669.149-.198.297-.768.967-.941 1.165-.173.198-.347.223-.644.074-.297-.149-1.255-.462-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.297-.347.446-.521.151-.172.2-.296.3-.495.099-.198.05-.372-.025-.521-.075-.148-.669-1.611-.916-2.206-.242-.579-.487-.501-.669-.51l-.57-.01c-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.263.489 1.694.626.712.226 1.36.194 1.872.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413z" />
    </svg>
  );
}

/** رمز الريال السعودي الرسمي الجديد (SAMA 2025) — يتدرّج مع حجم النص */
export function RiyalIcon({ className }: { className?: string }) {
  return (
    <svg
      width="1em"
      height="1em"
      viewBox="0 0 1124.14 1256.39"
      fill="currentColor"
      className={cn("inline-block shrink-0 translate-y-[0.08em]", className)}
      aria-hidden="true"
    >
      <path d="M699.62,1113.02h0c-20.06,44.48-33.32,92.75-38.4,143.37l424.51-90.24c20.06-44.47,33.31-92.75,38.4-143.37l-424.51,90.24Z" />
      <path d="M1085.73,895.8c20.06-44.47,33.32-92.75,38.4-143.37l-330.68,70.33v-135.2l292.27-62.11c20.06-44.47,33.32-92.75,38.4-143.37l-330.68,70.27V66.13c-50.67,28.45-95.67,66.32-132.25,110.99v403.35l-132.25,28.11V0c-50.67,28.44-95.67,66.32-132.25,110.99v525.69l-295.91,62.88c-20.06,44.47-33.33,92.75-38.42,143.37l334.33-71.05v170.26l-358.3,76.14c-20.06,44.47-33.32,92.75-38.4,143.37l375.04-79.7c30.53-6.35,56.77-24.4,73.83-49.24l68.78-101.97v-.02c7.14-10.55,11.3-23.27,11.3-36.97v-149.98l132.25-28.11v270.4l424.53-90.28Z" />
    </svg>
  );
}

/** مبلغ مالي = الرقم + رمز الريال */
export function Money({
  value,
  className,
}: {
  value: number;
  className?: string;
}) {
  return (
    <span className={cn("inline-flex items-center gap-1 whitespace-nowrap", className)}>
      {formatNumber(value)}
      <RiyalIcon />
    </span>
  );
}

export function PaymentBadge({ value }: { value: PaymentStatus }) {
  return <span className={cn("badge", paymentStyles[value])}>{value}</span>;
}

export function PlatformIcon({
  value,
  size = 13,
}: {
  value: Platform;
  size?: number;
}) {
  const p = {
    width: size,
    height: size,
    viewBox: "0 0 24 24",
    fill: "currentColor",
    "aria-hidden": true,
  } as const;
  switch (value) {
    case "TikTok":
      return (
        <svg {...p}>
          <path d="M12.53.02C13.84 0 15.14.01 16.44 0c.08 1.53.63 3.09 1.75 4.17 1.12 1.11 2.7 1.62 4.24 1.79v4.03c-1.44-.05-2.89-.35-4.2-.97-.57-.26-1.1-.59-1.62-.93-.01 2.92.01 5.84-.02 8.75-.08 1.4-.54 2.79-1.35 3.94-1.31 1.92-3.58 3.17-5.91 3.21-1.43.08-2.86-.31-4.08-1.03-2.02-1.19-3.44-3.37-3.65-5.71-.02-.5-.03-1-.01-1.49.18-1.9 1.12-3.72 2.58-4.96 1.66-1.44 3.98-2.13 6.15-1.72.02 1.48-.04 2.96-.04 4.44-.99-.32-2.15-.23-3.02.37-.63.41-1.11 1.04-1.36 1.75-.21.51-.15 1.07-.14 1.61.24 1.64 1.82 3.02 3.5 2.87 1.12-.01 2.19-.66 2.77-1.61.19-.33.4-.67.41-1.06.1-1.79.06-3.57.07-5.36.01-4.03-.01-8.05.02-12.07z" />
        </svg>
      );
    case "Meta":
      return (
        <svg {...p}>
          <path d="M6.915 4.03c-1.968 0-3.683 1.28-4.871 3.113C.704 9.208 0 11.883 0 14.449c0 .706.07 1.369.21 1.973a6.624 6.624 0 0 0 .265.86 5.297 5.297 0 0 0 .371.761c.696 1.159 1.818 1.927 3.593 1.927 1.497 0 2.633-.671 3.965-2.444.76-1.012 1.144-1.626 2.663-4.32l.756-1.339.186-.325c.061.1.121.196.183.3l2.152 3.595c.724 1.21 1.665 2.556 2.47 3.314 1.046.987 1.992 1.22 3.06 1.22 1.075 0 1.876-.355 2.455-.843a3.743 3.743 0 0 0 .81-.973c.542-.939.861-2.127.861-3.745 0-2.72-.681-5.357-2.084-7.45-1.282-1.912-2.957-2.93-4.716-2.93-1.047 0-2.088.467-3.053 1.308-.652.57-1.257 1.29-1.82 2.05-.69-.875-1.335-1.547-1.958-2.056-1.182-.966-2.315-1.303-3.454-1.303zm10.16 2.053c1.147 0 2.188.758 2.992 1.999 1.132 1.748 1.647 4.195 1.647 6.4 0 1.548-.368 2.9-1.839 2.9-.58 0-1.027-.23-1.664-1.004-.496-.601-1.343-1.878-2.832-4.358l-.617-1.028a44.908 44.908 0 0 0-1.255-1.98c.07-.109.141-.224.211-.327 1.12-1.667 2.118-2.602 3.157-2.602zm-10.201.553c1.265 0 2.058.791 2.675 1.446.307.327.737.871 1.234 1.579l-1.02 1.566c-.757 1.163-1.882 3.017-2.837 4.338-1.191 1.649-1.81 1.817-2.486 1.817-.524 0-1.038-.237-1.383-.794-.263-.426-.464-1.13-.464-2.046 0-2.221.63-4.535 1.66-6.088.454-.685.965-1.218 1.532-1.572a2.685 2.685 0 0 1 1.402-.41z" />
        </svg>
      );
    case "Google":
      return (
        <svg {...p}>
          <path d="M23.49 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.47c-.29 1.48-1.14 2.73-2.4 3.58v3h3.86c2.26-2.09 3.56-5.17 3.56-8.82z" />
          <path d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.86-3c-1.08.72-2.45 1.16-4.07 1.16-3.13 0-5.78-2.11-6.73-4.96H1.29v3.09C3.26 21.3 7.31 24 12 24z" />
          <path d="M5.27 14.29c-.25-.72-.38-1.49-.38-2.29s.14-1.57.38-2.29V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.98-3.09z" />
          <path d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.98 3.09C6.22 6.86 8.87 4.75 12 4.75z" />
        </svg>
      );
    case "Snapchat":
      return (
        <svg {...p}>
          <path d="M12.21 1.05c.95 0 3.83.26 5.2 3.32.46 1.03.34 2.78.25 4.18l-.01.06c-.01.17-.02.32-.02.47.06.04.17.08.34.08.24-.01.53-.08.86-.22.16-.07.36-.13.57-.13.16 0 .33.03.48.09.39.13.64.4.65.71.01.39-.36.73-1.1 1.02-.09.04-.19.07-.3.1-.37.12-.93.3-1.08.66-.08.18-.05.42.08.71v.01c.05.11 1.12 2.58 3.52 2.98.19.03.33.2.32.39 0 .06-.01.11-.03.16-.16.37-.83.64-2.05.83-.04.06-.08.24-.11.36-.03.13-.06.26-.1.4-.05.18-.18.27-.36.27h-.02c-.13 0-.32-.03-.56-.08-.36-.08-.81-.15-1.38-.15-.32 0-.65.03-.98.08-.64.11-1.19.5-1.83.95-.91.65-1.94 1.38-3.5 1.38l-.16-.01-.13.01c-1.56 0-2.58-.73-3.49-1.38-.64-.45-1.19-.84-1.83-.95-.33-.05-.66-.08-.98-.08-.6 0-1.06.09-1.38.16-.22.04-.42.08-.56.08-.23 0-.36-.13-.4-.28-.04-.13-.07-.27-.1-.4-.03-.12-.07-.3-.11-.36-1.22-.19-1.89-.46-2.05-.83-.02-.05-.03-.11-.03-.16-.01-.19.13-.36.32-.39 2.4-.4 3.47-2.87 3.52-2.98v-.01c.13-.29.16-.53.08-.71-.15-.36-.71-.54-1.08-.66-.11-.03-.21-.07-.3-.1-.93-.37-1.13-.75-1.09-1.1.04-.27.32-.49.7-.6.13-.04.29-.06.45-.06.24 0 .46.06.61.13.31.13.59.21.83.22.18 0 .29-.04.35-.08-.01-.15-.02-.31-.03-.47l-.01-.06c-.09-1.4-.2-3.15.26-4.18C8.36 1.31 11.24 1.05 12.18 1.05h.03z" />
        </svg>
      );
    default:
      return null;
  }
}

export function PlatformBadge({ value }: { value: Platform }) {
  return (
    <span className={cn("badge", platformStyles[value])}>
      <PlatformIcon value={value} />
      {value}
    </span>
  );
}

/** عرض منصة واحدة أو أكثر للعميل */
export function PlatformBadges({ values }: { values: Platform[] }) {
  if (!values?.length) return <span className="text-content-muted">—</span>;
  return (
    <span className="flex flex-wrap items-center gap-1">
      {values.map((p) => (
        <PlatformBadge key={p} value={p} />
      ))}
    </span>
  );
}

export function PageHeader({
  title,
  subtitle,
  actions,
}: {
  title: string;
  subtitle?: string;
  actions?: React.ReactNode;
}) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
      <div>
        <h1 className="text-2xl font-extrabold tracking-tight">{title}</h1>
        {subtitle && (
          <p className="mt-1 text-sm text-content-muted">{subtitle}</p>
        )}
      </div>
      {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
    </div>
  );
}

export function StatCard({
  title,
  value,
  hint,
  icon: Icon,
  tone = "brand",
  delay = 0,
  href,
}: {
  title: string;
  value: React.ReactNode;
  hint?: React.ReactNode;
  icon: LucideIcon;
  tone?: "brand" | "emerald" | "blue" | "amber" | "rose" | "slate";
  delay?: number;
  href?: string;
}) {
  const tones: Record<string, string> = {
    brand: "bg-brand-soft text-brand",
    emerald: "bg-emerald-500/15 text-emerald-500",
    blue: "bg-blue-500/15 text-blue-500",
    amber: "bg-amber-500/15 text-amber-500",
    rose: "bg-rose-500/15 text-rose-500",
    slate: "bg-slate-500/15 text-slate-400",
  };
  const inner = (
    <div className="flex items-start justify-between gap-3">
      <div className="min-w-0">
        <p className="text-sm text-content-muted">{title}</p>
        <p className="mt-2 text-2xl font-extrabold tracking-tight">{value}</p>
        {hint && <p className="mt-1 text-xs text-content-muted">{hint}</p>}
      </div>
      <span
        className={cn(
          "flex h-11 w-11 shrink-0 items-center justify-center rounded-xl",
          tones[tone]
        )}
      >
        <Icon size={20} />
      </span>
    </div>
  );
  const style = { animationDelay: `${delay}ms` };
  if (href) {
    return (
      <Link
        href={href}
        style={style}
        className="card animate-in block p-5 transition hover:-translate-y-0.5 hover:border-[color:var(--brand)] hover:shadow-md"
      >
        {inner}
      </Link>
    );
  }
  return (
    <div className="card animate-in p-5" style={style}>
      {inner}
    </div>
  );
}

export function EmptyState({ message }: { message: string }) {
  return (
    <div className="card flex flex-col items-center justify-center gap-2 py-16 text-center">
      <p className="text-4xl">📭</p>
      <p className="text-sm text-content-muted">{message}</p>
    </div>
  );
}
