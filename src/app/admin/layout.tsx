import type { Metadata } from "next";
import { Suspense } from "react";
import { AdminNav } from "@/components/admin-nav";

export const metadata: Metadata = { title: "Admin", robots: { index: false } };

export default function AdminLayout({ children }: LayoutProps<"/admin">) {
  return (
    <div className="grid grid-cols-1 gap-6 md:grid-cols-[11rem_minmax(0,1fr)]">
      <aside>
        <Suspense fallback={null}>
          <AdminNav />
        </Suspense>
      </aside>
      <div className="min-w-0">
        <Suspense fallback={<p>Loading…</p>}>{children}</Suspense>
      </div>
    </div>
  );
}
