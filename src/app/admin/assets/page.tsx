import { Suspense } from "react";
import RequireStaff from "@/components/auth/RequireStaff";

export default function AssetInfoPage() {
  return (
    <main className="flex-1">
      <Suspense fallback={null}>
        <RequireStaff />
      </Suspense>
    </main>
  );
}
