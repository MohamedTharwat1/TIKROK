"use client";

import { useMemo, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import {
  Plus,
  Search,
  FileDown,
  FileUp,
  FileText,
  Download,
  RotateCcw,
} from "lucide-react";
import { Client } from "@/lib/types";
import { useStore } from "@/lib/store";
import { useHydrated } from "@/lib/useHydrated";
import { ClientTable } from "./ClientTable";
import { ClientForm } from "./ClientForm";
import { PaymentsModal } from "./PaymentsModal";
import { PageHeader } from "./ui";
import { PAYMENT_STATUSES, PLATFORMS } from "@/lib/utils";
import { computePaymentStatus, nextDueDate } from "@/lib/billing";
import {
  exportClientsToExcel,
  importClientsFromExcel,
  downloadImportTemplate,
} from "@/lib/excel";
import { exportClientsToPDF } from "@/lib/pdf";

export function ClientsManager() {
  const clients = useStore((s) => s.clients);
  const addClient = useStore((s) => s.addClient);
  const deleteClient = useStore((s) => s.deleteClient);
  const resetDemo = useStore((s) => s.resetDemo);
  const hydrated = useHydrated();
  const focusId = useSearchParams().get("focus");

  const [query, setQuery] = useState("");
  const [platform, setPlatform] = useState("");
  const [payment, setPayment] = useState("");
  const [editing, setEditing] = useState<Client | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [toDelete, setToDelete] = useState<Client | null>(null);
  const [payClient, setPayClient] = useState<Client | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return clients
      .filter((c) => {
        if (platform && c.platform !== platform) return false;
        if (payment && computePaymentStatus(c) !== payment) return false;
        if (q) {
          const hay = `${c.company} ${c.contactName} ${c.whatsapp}`.toLowerCase();
          if (!hay.includes(q)) return false;
        }
        return true;
      })
      // ترتيب حسب موعد التحصيل القادم: الأقدم/الأقرب أولاً
      .sort((a, b) =>
        (nextDueDate(a) ?? "9999-99-99").localeCompare(nextDueDate(b) ?? "9999-99-99")
      );
  }, [clients, query, platform, payment]);

  async function onImport(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const rows = await importClientsFromExcel(file);
      rows.forEach((r) => addClient(r));
      alert(`تم استيراد ${rows.length} عميل بنجاح`);
    } catch {
      alert("تعذّر قراءة الملف. تأكد من استخدام القالب الصحيح.");
    }
    if (fileRef.current) fileRef.current.value = "";
  }

  const hasFilter = query || platform || payment;

  return (
    <div>
      <PageHeader
        title="قاعدة بيانات العملاء"
        subtitle={`${hydrated ? clients.length : 0} عميل · إدارة كاملة للحملات والعقود`}
        actions={
          <button
            className="btn-brand"
            onClick={() => {
              setEditing(null);
              setShowForm(true);
            }}
          >
            <Plus size={18} /> إضافة عميل
          </button>
        }
      />

      {/* أدوات */}
      <div className="card mb-5 p-4">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
          <div className="relative flex-1">
            <Search
              size={18}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-content-muted"
            />
            <input
              className="input pr-10"
              placeholder="بحث سريع: اسم الشركة، المسؤول، رقم الواتساب..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          </div>
          <div className="grid grid-cols-2 gap-2">
            <select
              className="input"
              value={platform}
              onChange={(e) => setPlatform(e.target.value)}
            >
              <option value="">كل المنصات</option>
              {PLATFORMS.map((p) => (
                <option key={p}>{p}</option>
              ))}
            </select>
            <select
              className="input"
              value={payment}
              onChange={(e) => setPayment(e.target.value)}
            >
              <option value="">كل حالات الدفع</option>
              {PAYMENT_STATUSES.map((s) => (
                <option key={s}>{s}</option>
              ))}
            </select>
          </div>
        </div>

        <div className="mt-3 flex flex-wrap items-center gap-2 border-t border-surface-border pt-3">
          <button
            className="btn-ghost text-xs"
            onClick={() => exportClientsToExcel(filtered)}
          >
            <FileDown size={16} /> تصدير Excel
          </button>
          <button
            className="btn-ghost text-xs"
            onClick={() => exportClientsToPDF(filtered, "تقرير العملاء")}
          >
            <FileText size={16} /> تصدير PDF
          </button>
          <button
            className="btn-ghost text-xs"
            onClick={() => fileRef.current?.click()}
          >
            <FileUp size={16} /> استيراد Excel
          </button>
          <button
            className="btn-ghost text-xs"
            onClick={() => downloadImportTemplate()}
          >
            <Download size={16} /> تحميل قالب الاستيراد
          </button>
          <input
            ref={fileRef}
            type="file"
            accept=".xlsx,.xls,.csv"
            hidden
            onChange={onImport}
          />
          {hasFilter && (
            <button
              className="btn-ghost text-xs"
              onClick={() => {
                setQuery("");
                setPlatform("");
                setPayment("");
              }}
            >
              مسح الفلاتر
            </button>
          )}
          <button
            className="btn-ghost mr-auto text-xs text-content-muted"
            onClick={() => {
              if (confirm("استعادة البيانات التجريبية؟ سيتم استبدال القائمة الحالية."))
                resetDemo();
            }}
          >
            <RotateCcw size={16} /> استعادة البيانات التجريبية
          </button>
        </div>
      </div>

      <ClientTable
        clients={hydrated ? filtered : []}
        focusId={focusId}
        onEdit={(c) => {
          setEditing(c);
          setShowForm(true);
        }}
        onDelete={(c) => setToDelete(c)}
        onPayments={(c) => setPayClient(c)}
      />

      {showForm && (
        <ClientForm client={editing} onClose={() => setShowForm(false)} />
      )}

      {payClient && (
        <PaymentsModal client={payClient} onClose={() => setPayClient(null)} />
      )}

      {toDelete && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm">
          <div className="card w-full max-w-sm animate-in p-6 text-center">
            <p className="text-4xl">🗑️</p>
            <h3 className="mt-3 text-lg font-bold">حذف العميل</h3>
            <p className="mt-1 text-sm text-content-muted">
              هل تريد حذف «{toDelete.company}»؟ لا يمكن التراجع.
            </p>
            <div className="mt-5 flex justify-center gap-2">
              <button className="btn-ghost" onClick={() => setToDelete(null)}>
                إلغاء
              </button>
              <button
                className="btn bg-rose-500 text-white"
                onClick={() => {
                  deleteClient(toDelete.id);
                  setToDelete(null);
                }}
              >
                حذف نهائي
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
