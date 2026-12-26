import Link from "next/link";
import { StatusBadge } from "@/components/status-badge";
import { getStats, listAllOrders } from "@/lib/admin";
import { requireAdminPage } from "@/lib/auth/session";
import { listProducts } from "@/lib/catalog";
import { date, rupees } from "@/lib/format";

const LOW_STOCK = 5;

export default async function Dashboard() {
  await requireAdminPage();
  const [stats, recent, products] = await Promise.all([getStats(), listAllOrders(undefined, 5), listProducts()]);
  const low = products.filter((p) => p.stock <= LOW_STOCK).sort((a, b) => a.stock - b.stock);
  const tiles = [
    ["Order value", rupees(stats.value), "All orders except cancelled"],
    ["Delivered", rupees(stats.delivered), "Cash collected on delivery"],
    ["Orders to fulfil", stats.open, `${stats.orders} orders in total`],
    ["Accounts", stats.customers, `${products.length} products listed`],
  ];

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-semibold">Dashboard</h1>
      <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {tiles.map(([label, value, note]) => (
          <li key={label} className="card">
            <p className="text-xs font-semibold uppercase tracking-wide text-oak">{label}</p>
            <p className="mt-1 text-2xl font-bold">{value}</p>
            <p className="text-xs text-walnut/60">{note}</p>
          </li>
        ))}
      </ul>
      <div className="grid gap-6 lg:grid-cols-2">
        <section className="card">
          <h2 className="mb-3 text-lg font-semibold">Recent orders</h2>
          {recent.length === 0 && <p className="text-sm">No orders yet.</p>}
          <ul className="divide-y divide-sand text-sm">
            {recent.map((o) => (
              <li key={o.id} className="flex items-center gap-3 py-2">
                <span className="mr-auto">#{o.id} · {o.fullName} <span className="text-walnut/60">{date(o.createdAt)}</span></span>
                <StatusBadge status={o.status} />
                <span className="font-semibold">{rupees(o.total)}</span>
              </li>
            ))}
          </ul>
          <Link href="/admin/orders" className="mt-3 inline-block text-sm font-semibold text-oak underline">All orders</Link>
        </section>
        <section className="card">
          <h2 className="mb-3 text-lg font-semibold">Low stock</h2>
          {low.length === 0 && <p className="text-sm">Every product has more than {LOW_STOCK} in stock.</p>}
          <ul className="divide-y divide-sand text-sm">
            {low.map((p) => (
              <li key={p.id} className="flex justify-between gap-3 py-2">
                <Link href={`/admin/products/${p.id}`} className="underline">{p.name}</Link>
                <span className={p.stock === 0 ? "font-semibold text-red-700" : ""}>{p.stock === 0 ? "Sold out" : `${p.stock} left`}</span>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </div>
  );
}
