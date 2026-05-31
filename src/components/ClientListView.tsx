"use client";

import { useState } from "react";
import { FileDown, FileText } from "lucide-react";
import { Client } from "@/lib/types";
import { useStore } from "@/lib/store";
import { useHydrated } from "@/lib/useHydrated";
import { ClientTable } from "./ClientTable";
import { ClientForm } from "./ClientForm";
import { PaymentsModal } from "./PaymentsModal";
import { PageHeader } from "./ui";
import { nextDueDate } from "@/lib/billing";
import { exportClientsToExcel } from "@/lib/excel";
import { exportClientsToPDF } from "@/lib/pdf";

export function ClientListView({
  title,
  subtitle,
  filter,
}: {
  title: string;
  subtitle: string;
  filter: (c: Client) => boolean;
}) {
  const clients = useStore((s) => s.clients);
  const deleteClient = useStore((s) => s.deleteClient);
  const hydrated = useHydrated();

  const [editing, setEditing] = useState<Client | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [payClient, setPayClient] = useState<Client | null>(null);

  const list = hydrated
    ? clients
        .filter(filter)
        .sort((a, b) =>
          (nextDueDate(a) ?? "9999-99-99").localeCompare(
            nextDueDate(b) ?? "9999-99-99"
          )
        )
    : [];

  return (
    <div>
      <PageHeader
        title={title}
        subtitle={`${list.length} عميل · ${subtitle}`}
        actions={
          <>
            <button className="btn-ghost" onClick={() => exportClientsToExcel(list)}>
              <FileDown size={16} /> Excel
            </button>
            <button className="btn-ghost" onClick={() => exportClientsToPDF(list, title)}>
              <FileText size={16} /> PDF
            </button>
          </>
        }
      />

      <ClientTable
        clients={list}
        onEdit={(c) => {
          setEditing(c);
          setShowForm(true);
        }}
        onDelete={(c) => {
          if (confirm(`حذف «${c.company}»؟`)) deleteClient(c.id);
        }}
        onPayments={(c) => setPayClient(c)}
      />

      {showForm && (
        <ClientForm client={editing} onClose={() => setShowForm(false)} />
      )}

      {payClient && (
        <PaymentsModal client={payClient} onClose={() => setPayClient(null)} />
      )}
    </div>
  );
}
