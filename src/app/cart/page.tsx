"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { api, json, RequestError } from "@/lib/api";
import { rupees } from "@/lib/format";
import type { CartResponse, CheckoutResponse, DeliveryQuote } from "@/types";

export default function CartPage() {
  const [cart, setCart] = useState<CartResponse | null>(null);
  const [quote, setQuote] = useState<DeliveryQuote | null>(null);
  const [placed, setPlaced] = useState<CheckoutResponse | null>(null);
  const [signedOut, setSignedOut] = useState(false);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    api<CartResponse>("/api/cart")
      .then(setCart)
      .catch((e: RequestError) => (e.status === 401 ? setSignedOut(true) : setError(e.message)));
  }, []);

  async function run(task: () => Promise<void>) {
    setBusy(true);
    setError("");
    try {
      await task();
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  }

  const setQuantity = (productId: number, quantity: number) =>
    run(async () => {
      setCart(await api<CartResponse>("/api/cart", json("PUT", { productId, quantity })));
      setQuote(null); // the fee depends on the subtotal
    });

  const checkPincode = (pincode: string) =>
    run(async () => {
      if (!/^[1-9][0-9]{5}$/.test(pincode)) return setQuote(null);
      setQuote(await api<DeliveryQuote>(`/api/delivery?subtotal=${cart!.subtotal}&pincode=${pincode}`));
    });

  function checkout(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = Object.fromEntries(new FormData(event.currentTarget));
    run(async () => setPlaced(await api<CheckoutResponse>("/api/orders", json("POST", data))));
  }

  if (placed)
    return (
      <div className="card mx-auto max-w-md text-center">
        <h1 className="text-2xl font-bold">Order #{placed.orderId} placed</h1>
        <p className="mt-2">Total {rupees(placed.total)}, arriving in about {placed.etaDays} days.</p>
        <Link href="/orders" className="btn mt-4 inline-block">View my orders</Link>
      </div>
    );
  if (signedOut) return <p><Link href="/account" className="underline">Sign in</Link> to see your cart.</p>;
  if (!cart) return <p>{error || "Loading your cart…"}</p>;
  if (cart.lines.length === 0) return <p>Your cart is empty. <Link href="/shop" className="underline">Browse furniture</Link>.</p>;

  return (
    <div className="grid gap-8 md:grid-cols-[2fr_1fr]">
      <ul className="space-y-3">
        {cart.lines.map(({ product, quantity }) => (
          <li key={product.id} className="card flex items-center gap-4">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={product.imageUrl} alt="" className="h-20 w-24 rounded-lg object-cover" />
            <div className="mr-auto">
              <p className="font-semibold">{product.name}</p>
              <p className="text-sm">{rupees(product.price)}</p>
            </div>
            <button className="btn" aria-label={`Decrease ${product.name}`} disabled={busy} onClick={() => setQuantity(product.id, quantity - 1)}>−</button>
            <span>{quantity}</span>
            <button className="btn" aria-label={`Increase ${product.name}`} disabled={busy} onClick={() => setQuantity(product.id, quantity + 1)}>+</button>
          </li>
        ))}
      </ul>
      <form onSubmit={checkout} className="card h-fit space-y-3">
        <h2 className="text-lg font-bold">Delivery details</h2>
        <input className="field" name="fullName" placeholder="Full name" required />
        <input className="field" name="phone" placeholder="Phone number" required />
        <textarea className="field" name="address" placeholder="Address" minLength={10} required />
        <input className="field" name="pincode" placeholder="Pincode" inputMode="numeric" maxLength={6} required onChange={(e) => checkPincode(e.target.value)} />
        <p className="flex justify-between text-sm"><span>Subtotal</span><span>{rupees(cart.subtotal)}</span></p>
        <p className="flex justify-between text-sm">
          <span>Delivery</span>
          <span>{quote ? (quote.fee ? rupees(quote.fee) : "Free") : "Enter pincode"}</span>
        </p>
        <p className="flex justify-between font-bold"><span>Total</span><span>{rupees(cart.subtotal + (quote?.fee ?? 0))}</span></p>
        {error && <p role="alert" className="text-sm text-red-700">{error}</p>}
        <button className="btn w-full" disabled={busy}>Place order (cash on delivery)</button>
      </form>
    </div>
  );
}
