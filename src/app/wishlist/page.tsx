"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { ProductCard } from "@/components/product-card";
import { api, RequestError } from "@/lib/api";
import type { ProductView } from "@/types";

export default function WishlistPage() {
  const [products, setProducts] = useState<ProductView[] | null>(null);
  const [error, setError] = useState<RequestError | null>(null);

  useEffect(() => {
    api<ProductView[]>("/api/wishlist").then(setProducts).catch(setError);
  }, []);

  return (
    <>
      <h1 className="heading mb-8">Your wishlist</h1>
      {error?.status === 401 ? (
        <p><Link href="/account?next=/wishlist" className="underline">Sign in</Link> to see your saved pieces.</p>
      ) : error ? (
        <p role="alert">{error.message}</p>
      ) : !products ? (
        <p>Loading…</p>
      ) : products.length === 0 ? (
        <p>Nothing saved yet. Tap the heart on any piece. <Link href="/shop" className="underline">Browse the shop</Link></p>
      ) : (
        <ul className="grid gap-x-5 gap-y-10 sm:grid-cols-2 lg:grid-cols-4">
          {products.map((p) => <ProductCard key={p.id} product={p} />)}
        </ul>
      )}
    </>
  );
}
