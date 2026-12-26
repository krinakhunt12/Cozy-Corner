"use client";
import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { StatusBadge } from "@/components/status-badge";
import { api, RequestError } from "@/lib/api";
import { date, rupees } from "@/lib/format";
import type { OrderWithItems } from "@/types";

export default function OrdersPage() {
  const [orders, setOrders] = useState<OrderWithItems[] | null>(null);
  const [error, setError] = useState<RequestError | null>(null);
  const [notice, setNotice] = useState("");

  const load = useCallback(() => {
    api<OrderWithItems[]>("/api/orders").then(setOrders).catch(setError);
  }, []);
  useEffect(load, [load]);

  async function cancel(id: number) {
    if (!window.confirm(`Cancel order #${id}?`)) return;
    setNotice("");
    try {
      await api(`/api/orders/${id}`, { method: "DELETE" });
    } catch (e) {
      setNotice((e as Error).message);
    }
    load();
  }

  if (error?.status === 401) return <p><Link href="/account" className="underline">Sign in</Link> to see your orders.</p>;
  if (error) return <p role="alert">{error.message}</p>;
  if (!orders) return <p>Loading your orders…</p>;
  if (orders.length === 0) return <p>No orders yet. <Link href="/shop" className="underline">Browse furniture</Link>.</p>;

  return (
    <ul className="space-y-4">
      {notice && <li role="alert" className="text-sm text-red-700">{notice}</li>}
      {orders.map((order) => (
        <li key={order.id} className="card">
          <p className="flex justify-between font-semibold">
            <span className="flex items-center gap-2">Order #{order.id} <StatusBadge status={order.status} /></span>
            <span>{rupees(order.total)}</span>
          </p>
          <ul className="my-2 text-sm">
            {order.items.map((item) => (
              <li key={item.id}>{item.quantity} × {item.name}</li>
            ))}
          </ul>
          <a href={`/api/orders/${order.id}/invoice`} className="mb-2 inline-block text-sm font-semibold text-oak underline">
            Download invoice
          </a>
          {order.status === "placed" && (
            <button className="mb-2 ml-4 cursor-pointer text-sm font-semibold text-red-700 underline" onClick={() => cancel(order.id)}>
              Cancel order
            </button>
          )}
          <p className="text-xs text-walnut/60">
            {date(order.createdAt)} · to {order.fullName}, {order.pincode}
          </p>
        </li>
      ))}
    </ul>
  );
}
