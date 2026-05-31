import { Suspense } from "react";
import { ClientsManager } from "@/components/ClientsManager";

export default function ClientsPage() {
  return (
    <Suspense>
      <ClientsManager />
    </Suspense>
  );
}
