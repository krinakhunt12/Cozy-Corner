import { desc } from "drizzle-orm";
import { ActionButton } from "@/components/action-button";
import { db } from "@/db";
import { enquiries } from "@/db/schema";
import { requireAdminPage } from "@/lib/auth/session";
import { date } from "@/lib/format";

export default async function AdminEnquiries() {
  await requireAdminPage();
  const rows = await db.select().from(enquiries).orderBy(enquiries.handled, desc(enquiries.id)).limit(100);

  return (
    <div className="space-y-4">
      <h1 className="text-3xl">Enquiries</h1>
      {rows.length === 0 && <p>No messages yet.</p>}
      <ul className="space-y-3">
        {rows.map((e) => (
          <li key={e.id} className="card space-y-2 text-sm">
            <p className="flex flex-wrap items-center gap-3">
              <strong>{e.name}</strong>
              <a href={`mailto:${e.email}`} className="underline">{e.email}</a>
              <span className="mr-auto text-walnut/60">{date(e.createdAt)}</span>
              <span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${e.handled ? "bg-green-100 text-green-900" : "bg-amber-100 text-amber-900"}`}>
                {e.handled ? "Handled" : "New"}
              </span>
            </p>
            <p className="whitespace-pre-wrap">{e.message}</p>
            <div className="flex gap-3">
              {!e.handled && <ActionButton url={`/api/admin/enquiries/${e.id}`} method="PATCH">Mark handled</ActionButton>}
              <ActionButton url={`/api/admin/enquiries/${e.id}`} method="DELETE" confirm="Delete this message?" className="btn-outline">Delete</ActionButton>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
