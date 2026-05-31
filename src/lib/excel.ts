"use client";

import * as XLSX from "xlsx";
import { Client, Platform } from "./types";
import {
  computePaymentStatus,
  nextDueDate,
  overdueAmount,
} from "./billing";
import { formatDate } from "./utils";

const headers = [
  "اسم الشركة",
  "اسم المسؤول",
  "واتساب",
  "المنصة",
  "تاريخ بدء الاشتراك",
  "الاشتراك الشهري",
  "حالة الدفع",
  "التحصيل القادم",
  "المتأخرات",
  "آخر متابعة",
  "المتابعة القادمة",
  "ملاحظات",
];

export function exportClientsToExcel(clients: Client[]) {
  const rows = clients.map((c) => ({
    "اسم الشركة": c.company,
    "اسم المسؤول": c.contactName,
    واتساب: c.whatsapp,
    المنصة: c.platforms.join("، "),
    "تاريخ بدء الاشتراك": c.subscriptionStart,
    "الاشتراك الشهري": c.monthlyFee,
    "حالة الدفع": computePaymentStatus(c),
    "التحصيل القادم": formatDate(nextDueDate(c)),
    المتأخرات: overdueAmount(c),
    "آخر متابعة": c.lastFollowUp ?? "",
    "المتابعة القادمة": c.nextFollowUp ?? "",
    ملاحظات: c.notes,
  }));

  const ws = XLSX.utils.json_to_sheet(rows, { header: headers });
  ws["!cols"] = headers.map(() => ({ wch: 18 }));
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, "العملاء");
  XLSX.writeFile(wb, `عملاء-الإعلانات-${new Date().toISOString().slice(0, 10)}.xlsx`);
}

export function downloadImportTemplate() {
  const tplHeaders = [
    "اسم الشركة",
    "اسم المسؤول",
    "واتساب",
    "المنصة",
    "تاريخ بدء الاشتراك",
    "الاشتراك الشهري",
    "آخر متابعة",
    "المتابعة القادمة",
    "ملاحظات",
  ];
  const ws = XLSX.utils.json_to_sheet([], { header: tplHeaders });
  ws["!cols"] = tplHeaders.map(() => ({ wch: 18 }));
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, "قالب");
  XLSX.writeFile(wb, "قالب-استيراد-العملاء.xlsx");
}

const platforms: Platform[] = ["TikTok", "Meta", "Google", "Snapchat"];

export async function importClientsFromExcel(
  file: File
): Promise<Omit<Client, "id" | "createdAt">[]> {
  const buf = await file.arrayBuffer();
  const wb = XLSX.read(buf, { type: "array" });
  const ws = wb.Sheets[wb.SheetNames[0]];
  const json = XLSX.utils.sheet_to_json<Record<string, unknown>>(ws);

  return json.map((r) => {
    const get = (k: string) => String(r[k] ?? "").trim();
    // المنصات: مفصولة بفاصلة عربية أو لاتينية أو "/"
    const picked = get("المنصة")
      .split(/[,،/]+/)
      .map((s) => platforms.find((p) => p === s.trim()))
      .filter(Boolean) as Platform[];
    const clientPlatforms = picked.length ? picked : (["Meta"] as Platform[]);
    const whatsapp = get("واتساب");
    return {
      company: get("اسم الشركة") || "عميل بدون اسم",
      contactName: get("اسم المسؤول"),
      whatsapp,
      platforms: clientPlatforms,
      subscriptionStart:
        get("تاريخ بدء الاشتراك") || new Date().toISOString().slice(0, 10),
      monthlyFee: Number(r["الاشتراك الشهري"]) || 0,
      payments: {},
      lastFollowUp: get("آخر متابعة") || null,
      nextFollowUp: get("المتابعة القادمة") || null,
      notes: get("ملاحظات"),
      attachments: [],
      whatsappUrl: whatsapp ? `https://wa.me/${whatsapp.replace(/[^0-9]/g, "")}` : "",
    };
  });
}
