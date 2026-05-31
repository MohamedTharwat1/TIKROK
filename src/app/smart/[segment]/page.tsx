import { SmartSegment } from "@/components/SmartSegment";

export const dynamicParams = false;

export function generateStaticParams() {
  return ["today", "expiring", "late", "paid", "unpaid"].map((segment) => ({
    segment,
  }));
}

export default function SmartPage({
  params,
}: {
  params: { segment: string };
}) {
  return <SmartSegment segment={params.segment} />;
}
