"use client";

import { Calendar } from "@/components/Calendar";
import { PageHeader } from "@/components/ui";

export default function CalendarPage() {
  return (
    <div>
      <PageHeader
        title="تقويم المتابعات"
        subtitle="جميع مواعيد المتابعة ونهايات الباقات — مع السحب والإفلات لتعديل المواعيد"
      />
      <Calendar />
    </div>
  );
}
