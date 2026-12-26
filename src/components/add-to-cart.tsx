"use client";
import Link from "next/link";
import { useState } from "react";
import { api, json, RequestError } from "@/lib/api";
import type { CartResponse } from "@/types";

export function AddToCart({ productId }: { productId: number }) {
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<React.ReactNode>(null);

  async function add() {
    setBusy(true);
    setMessage(null);
    try {
      const cart = await api<CartResponse>("/api/cart");
      const current = cart.lines.find((l) => l.product.id === productId)?.quantity ?? 0;
      await api("/api/cart", json("PUT", { productId, quantity: current + 1 }));
      setMessage(<>Added. <Link href="/cart" className="underline">View cart</Link></>);
    } catch (error) {
      setMessage(
        error instanceof RequestError && error.status === 401 ? (
          <><Link href="/account" className="underline">Sign in</Link> to add items to your cart.</>
        ) : (
          (error as Error).message
        ),
      );
    } finally {
      setBusy(false);
    }
  }

  return (
    <div>
      <button className="btn" onClick={add} disabled={busy}>Add to cart</button>
      <p role="status" className="mt-3 text-sm">{message}</p>
    </div>
  );
}
