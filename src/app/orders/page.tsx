"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { api, RequestError } from "@/lib/api";
import { rupees } from "@/lib/format";
import type { OrderWithItems } from "@/types";

export default function OrdersPage() {
  const [orders, setOrders] = useState<OrderWithItems[] | null>(null);
  const [error, setError] = useState<RequestError | null>(null);

  useEffect(() => {
    api<OrderWithItems[]>("/api/orders").then(setOrders).catch(setError);
  }, []);

  if (error?.status === 401) return <p><Link href="/account" className="underline">Sign in</Link> to see your orders.</p>;
  if (error) return <p role="alert">{error.message}</p>;
  if (!orders) return <p>Loading your orders…</p>;
  if (orders.length === 0) return <p>No orders yet.</p>;

  return (
    <ul className="space-y-4">
      {orders.map((order) => (
        <li key={order.id} className="card">
          <p className="flex justify-between font-semibold">
            <span>Order #{order.id} · {order.status}</span>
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
          <p className="text-xs text-walnut/60">
            {new Date(order.createdAt).toLocaleDateString("en-IN")} · to {order.fullName}, {order.pincode}
          </p>
        </li>
      ))}
    </ul>
  );
}
