import Link from "next/link";
import { ActionButton } from "@/components/action-button";
import { StatusBadge } from "@/components/status-badge";
import { listAllOrders } from "@/lib/admin";
import { requireAdminPage } from "@/lib/auth/session";
import { date, rupees } from "@/lib/format";
import { NEXT_STATUSES, ORDER_STATUSES, type OrderStatus } from "@/types";

const ACTIONS: Record<OrderStatus, string> = { placed: "", confirmed: "Confirm", shipped: "Mark shipped", delivered: "Mark delivered", cancelled: "Cancel order" };

export default async function AdminOrders({ searchParams }: PageProps<"/admin/orders">) {
  await requireAdminPage();
  const { status } = await searchParams;
  const filter = ORDER_STATUSES.find((s) => s === status);
  const orders = await listAllOrders(filter);

  return (
    <div className="space-y-4">
      <h1 className="text-3xl font-semibold">Orders</h1>
      <nav aria-label="Filter by status" className="flex flex-wrap gap-2 text-sm">
        {[undefined, ...ORDER_STATUSES].map((s) => (
          <Link key={s ?? "all"} href={s ? `/admin/orders?status=${s}` : "/admin/orders"} className={`chip capitalize ${filter === s ? "chip-on" : ""}`}>
            {s ?? "all"}
          </Link>
        ))}
      </nav>
      {orders.length === 0 && <p>No {filter} orders.</p>}
      <ul className="space-y-3">
        {orders.map((o) => (
          <li key={o.id} className="card space-y-2 text-sm">
            <p className="flex flex-wrap items-center gap-3">
              <strong className="text-base">Order #{o.id}</strong>
              <StatusBadge status={o.status} />
              <span className="mr-auto text-walnut/60">{date(o.createdAt)}</span>
              <strong className="text-base">{rupees(o.total)}</strong>
            </p>
            <p>{o.fullName} · {o.phone}<br />{o.address}, {o.pincode}</p>
            <ul>{o.items.map((i) => <li key={i.id}>{i.quantity} × {i.name} — {rupees(i.unitPrice * i.quantity)}</li>)}</ul>
            <div className="flex flex-wrap gap-3">
              {(NEXT_STATUSES[o.status as OrderStatus] ?? []).map((next) => (
                <ActionButton
                  key={next}
                  url={`/api/admin/orders/${o.id}`}
                  method="PATCH"
                  data={{ status: next }}
                  confirm={next === "cancelled" ? `Cancel order #${o.id} and return its items to stock?` : undefined}
                  className={next === "cancelled" ? "btn-outline" : "btn"}
                >
                  {ACTIONS[next]}
                </ActionButton>
              ))}
            </div>
          </li>
        ))}
      </ul>
      {orders.length === 100 && <p className="text-sm">Showing the latest 100 orders.</p>}
    </div>
  );
}
