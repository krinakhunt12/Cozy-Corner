import Link from "next/link";
import { rupees } from "@/lib/format";
import type { ProductView } from "@/types";
import { WishlistButton } from "./wishlist-button";

export function ProductCard({ product: p }: { product: ProductView }) {
  return (
    <li className="group relative">
      <Link href={`/products/${p.slug}`} className="block">
        <div className="overflow-hidden rounded-2xl bg-linen">
          {/* Served straight from the public Neon bucket. */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={p.imageUrl} alt={p.name} loading="lazy" className="aspect-4/3 w-full object-cover transition duration-500 group-hover:scale-[1.04]" />
        </div>
        <p className="mt-3 text-[0.7rem] font-bold uppercase tracking-[0.18em] text-walnut/50">{p.category}</p>
        <div className="flex flex-wrap items-baseline justify-between gap-x-3">
          <h3 className="text-lg leading-snug">{p.name}</h3>
          <p className="font-bold">{rupees(p.price)}</p>
        </div>
        {p.stock === 0 && <p className="text-sm font-semibold text-red-700">Sold out</p>}
        {p.stock > 0 && p.stock <= 4 && <p className="text-sm font-semibold text-oak">Only {p.stock} left</p>}
      </Link>
      <div className="absolute right-3 top-3"><WishlistButton productId={p.id} name={p.name} /></div>
    </li>
  );
}
