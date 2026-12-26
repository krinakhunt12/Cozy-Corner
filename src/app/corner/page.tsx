"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { api, json, RequestError } from "@/lib/api";
import { rupees } from "@/lib/format";
import type { CartResponse, Category, ProductView } from "@/types";

const STEPS: { title: string; categories: Category[] }[] = [
  { title: "Somewhere to sit", categories: ["Chairs", "Sofas"] },
  { title: "Somewhere for your cup", categories: ["Tables"] },
  { title: "A warm light", categories: ["Lighting"] },
];

export default function CornerPage() {
  const [products, setProducts] = useState<ProductView[]>([]);
  const [picks, setPicks] = useState<(ProductView | undefined)[]>([]);
  const [message, setMessage] = useState<React.ReactNode>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    api<ProductView[]>("/api/catalogue").then(setProducts).catch((e: Error) => setMessage(e.message));
  }, []);

  const chosen = picks.filter((p) => p !== undefined);
  const total = chosen.reduce((sum, p) => sum + p.price, 0);

  async function addAll() {
    setBusy(true);
    setMessage(null);
    try {
      let cart = await api<CartResponse>("/api/cart");
      for (const product of chosen) {
        const quantity = (cart.lines.find((l) => l.product.id === product.id)?.quantity ?? 0) + 1;
        cart = await api<CartResponse>("/api/cart", json("PUT", { productId: product.id, quantity }));
      }
      setMessage(<>Your corner is in the cart. <Link href="/cart" className="underline">View cart</Link></>);
    } catch (error) {
      setMessage(
        error instanceof RequestError && error.status === 401 ? (
          <><Link href="/account" className="underline">Sign in</Link> to add your corner to the cart.</>
        ) : (
          (error as Error).message
        ),
      );
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="space-y-8">
      <h1 className="text-3xl font-semibold">Build your corner</h1>
      {STEPS.map((step, i) => (
        <section key={step.title}>
          <h2 className="mb-3 text-xl">{i + 1}. {step.title}</h2>
          <ul className="flex gap-4 overflow-x-auto pb-2">
            {products.filter((p) => step.categories.includes(p.category as Category)).map((p) => (
              <li key={p.id} className="w-44 shrink-0">
                <button
                  className={`card w-full cursor-pointer text-left disabled:cursor-not-allowed disabled:opacity-50 ${picks[i]?.id === p.id ? "ring-2 ring-oak" : ""}`}
                  aria-pressed={picks[i]?.id === p.id}
                  disabled={p.stock === 0}
                  onClick={() => {
                    const next = [...picks];
                    next[i] = picks[i]?.id === p.id ? undefined : p;
                    setPicks(next);
                    setMessage(null);
                  }}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={p.imageUrl} alt="" className="aspect-4/3 w-full rounded-t-[4rem] rounded-b-lg object-cover" />
                  <span className="mt-2 block text-sm font-semibold">{p.name}</span>
                  <span className="block text-sm">{p.stock === 0 ? "Sold out" : rupees(p.price)}</span>
                </button>
              </li>
            ))}
          </ul>
        </section>
      ))}
      <div className="card sticky bottom-4 flex flex-wrap items-center gap-4 shadow-lg">
        <p className="mr-auto">
          <strong>{chosen.length} of {STEPS.length} chosen</strong> · {rupees(total)}
          <span className="block text-sm">
            {total >= 25_000 ? "Delivery is free for this corner." : `Add ${rupees(25_000 - total)} for free delivery.`}
          </span>
        </p>
        <span role="status" className="text-sm">{message}</span>
        <button className="btn" disabled={busy || chosen.length === 0} onClick={addAll}>Add to cart</button>
      </div>
    </div>
  );
}
