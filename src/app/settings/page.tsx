"use client";

import { useRef } from "react";
import { Palette, Bell, Database, Image as ImageIcon, Download, Upload } from "lucide-react";
import { useStore } from "@/lib/store";
import { useHydrated } from "@/lib/useHydrated";
import { PageHeader } from "@/components/ui";
import { cn } from "@/lib/utils";

const COLORS = ["#16a34a", "#2563eb", "#f97316", "#dc2626", "#9333ea", "#0891b2"];

export default function SettingsPage() {
  const settings = useStore((s) => s.settings);
  const updateSettings = useStore((s) => s.updateSettings);
  const clients = useStore((s) => s.clients);
  const setClients = useStore((s) => s.setClients);
  const hydrated = useHydrated();
  const logoRef = useRef<HTMLInputElement>(null);
  const backupRef = useRef<HTMLInputElement>(null);

  function onLogo(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => updateSettings({ logoDataUrl: reader.result as string });
    reader.readAsDataURL(file);
  }

  function exportBackup() {
    const blob = new Blob([JSON.stringify({ clients, settings }, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  }

  function importBackup(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const data = JSON.parse(reader.result as string);
        if (Array.isArray(data.clients)) setClients(data.clients);
        if (data.settings) updateSettings(data.settings);
        alert("تم استعادة النسخة الاحتياطية بنجاح");
      } catch {
        alert("ملف غير صالح");
      }
    };
    reader.readAsText(file);
  }

  async function toggleDesktop(v: boolean) {
    if (v) {
      if (typeof window === "undefined" || !("Notification" in window)) {
        alert("متصفحك لا يدعم إشعارات سطح المكتب");
        return;
      }
      const perm = await Notification.requestPermission();
      if (perm !== "granted") {
        alert("لم يُمنح إذن الإشعارات. فعّله من إعدادات الموقع في المتصفح ثم أعد المحاولة.");
        updateSettings({ desktopNotifications: false });
        return;
      }
      new Notification("تم تفعيل الإشعارات ✅", {
        body: "ستصلك تنبيهات بما يحتاج اهتمامك (متابعات، تحصيلات، متأخرات).",
      });
    }
    updateSettings({ desktopNotifications: v });
  }

  if (!hydrated) return <PageHeader title="الإعدادات" subtitle="جارٍ التحميل..." />;

  return (
    <div>
      <PageHeader title="الإعدادات" subtitle="خصّص النظام حسب احتياجك" />

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        {/* العلامة التجارية */}
        <section className="card p-6">
          <h3 className="mb-4 flex items-center gap-2 text-sm font-bold">
            <Palette size={18} className="text-brand" /> الهوية والألوان
          </h3>

          <label className="label">اسم الشعار</label>
          <input
            className="input mb-4"
            value={settings.logoText}
            onChange={(e) => updateSettings({ logoText: e.target.value })}
          />

          <label className="label">اللون الأساسي للنظام</label>
          <div className="mb-4 flex flex-wrap gap-2">
            {COLORS.map((c) => (
              <button
                key={c}
                onClick={() => updateSettings({ brandColor: c })}
                className={cn(
                  "h-9 w-9 rounded-full border-2 transition",
                  settings.brandColor === c
                    ? "border-content scale-110"
                    : "border-transparent"
                )}
                style={{ backgroundColor: c }}
                aria-label={c}
              />
            ))}
            <input
              type="color"
              value={settings.brandColor}
              onChange={(e) => updateSettings({ brandColor: e.target.value })}
              className="h-9 w-9 cursor-pointer rounded-full border-0 bg-transparent p-0"
              title="لون مخصص"
            />
          </div>

          <label className="label">الشعار (صورة)</label>
          <div className="flex items-center gap-3">
            <div className="flex h-14 w-14 items-center justify-center overflow-hidden rounded-xl bg-brand text-white">
              {settings.logoDataUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={settings.logoDataUrl} alt="logo" className="h-full w-full object-cover" />
              ) : (
                <ImageIcon size={22} />
              )}
            </div>
            <button className="btn-ghost" onClick={() => logoRef.current?.click()}>
              رفع شعار
            </button>
            {settings.logoDataUrl && (
              <button
                className="btn-ghost text-rose-500"
                onClick={() => updateSettings({ logoDataUrl: undefined })}
              >
                إزالة
              </button>
            )}
            <input ref={logoRef} type="file" accept="image/*" hidden onChange={onLogo} />
          </div>
        </section>

        {/* الإشعارات */}
        <section className="card p-6">
          <h3 className="mb-4 flex items-center gap-2 text-sm font-bold">
            <Bell size={18} className="text-brand" /> إعدادات الإشعارات
          </h3>
          <Toggle
            label="تنبيهات مواعيد المتابعة"
            desc="إشعار عند حلول موعد متابعة عميل"
            value={settings.notifyFollowUps}
            onChange={(v) => updateSettings({ notifyFollowUps: v })}
          />
          <Toggle
            label="تنبيهات انتهاء الباقات"
            desc="قبل 7 و 3 أيام ويوم الانتهاء"
            value={settings.notifyPackages}
            onChange={(v) => updateSettings({ notifyPackages: v })}
          />
          <Toggle
            label="تنبيهات الدفعات المتأخرة"
            desc="إشعار عند وجود دفعة متأخرة أو غير محصّلة"
            value={settings.notifyPayments}
            onChange={(v) => updateSettings({ notifyPayments: v })}
          />
          <Toggle
            label="إشعارات المتصفح (سطح المكتب)"
            desc="ملخّص يومي بما يحتاج اهتمامك عند فتح النظام وأثناء عمله"
            value={settings.desktopNotifications}
            onChange={toggleDesktop}
          />
        </section>

        {/* النسخ الاحتياطي */}
        <section className="card p-6 lg:col-span-2">
          <h3 className="mb-4 flex items-center gap-2 text-sm font-bold">
            <Database size={18} className="text-brand" /> النسخ الاحتياطي والبيانات
          </h3>
          <Toggle
            label="النسخ الاحتياطي التلقائي"
            desc="حفظ البيانات تلقائياً في المتصفح (مفعّل عبر التخزين المحلي)"
            value={settings.autoBackup}
            onChange={(v) => updateSettings({ autoBackup: v })}
          />
          <div className="mt-4 flex flex-wrap gap-2">
            <button className="btn-ghost" onClick={exportBackup}>
              <Download size={16} /> تصدير نسخة احتياطية (JSON)
            </button>
            <button className="btn-ghost" onClick={() => backupRef.current?.click()}>
              <Upload size={16} /> استعادة نسخة احتياطية
            </button>
            <input ref={backupRef} type="file" accept=".json" hidden onChange={importBackup} />
          </div>
        </section>
      </div>
    </div>
  );
}

function Toggle({
  label,
  desc,
  value,
  onChange,
}: {
  label: string;
  desc: string;
  value: boolean;
  onChange: (v: boolean) => void;
}) {
  return (
    <div className="flex items-center justify-between gap-4 border-b border-surface-border py-3 last:border-0">
      <div>
        <p className="text-sm font-semibold">{label}</p>
        <p className="text-xs text-content-muted">{desc}</p>
      </div>
      <button
        onClick={() => onChange(!value)}
        className={cn(
          "relative h-6 w-11 shrink-0 rounded-full transition",
          value ? "bg-brand" : "bg-surface-border"
        )}
        aria-pressed={value}
      >
        <span
          className={cn(
            "absolute top-0.5 h-5 w-5 rounded-full bg-white transition-all",
            value ? "right-0.5" : "right-[22px]"
          )}
        />
      </button>
    </div>
  );
}
