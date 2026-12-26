import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { Suspense } from "react";
import { AddToCart } from "@/components/add-to-cart";
import { LiveStock } from "@/components/live-stock";
import { ProductCard } from "@/components/product-card";
import { ReviewForm } from "@/components/review-form";
import { WishlistButton } from "@/components/wishlist-button";
import { findProduct, listProducts } from "@/lib/catalog";
import { date, rupees } from "@/lib/format";
import { listReviews } from "@/lib/reviews";

export async function generateMetadata({ params }: PageProps<"/products/[slug]">): Promise<Metadata> {
  await connection();
  const product = await findProduct((await params).slug);
  return product ? { title: product.name, description: product.description } : {};
}

export default function ProductPage({ params }: PageProps<"/products/[slug]">) {
  return (
    <Suspense fallback={<p>Loading…</p>}>
      <ProductDetail params={params} />
    </Suspense>
  );
}

const stars = (n: number) => "★★★★★".slice(0, n) + "☆☆☆☆☆".slice(0, 5 - n);

async function ProductDetail({ params }: Pick<PageProps<"/products/[slug]">, "params">) {
  await connection();
  const product = await findProduct((await params).slug);
  if (!product) notFound();
  const [reviews, all] = await Promise.all([listReviews(product.id), listProducts()]);
  const related = [...all.filter((p) => p.category === product.category), ...all.filter((p) => p.category !== product.category)]
    .filter((p) => p.id !== product.id)
    .slice(0, 4);
  const average = reviews.length ? reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length : 0;

  return (
    <div className="space-y-20">
      <div>
        <nav aria-label="Breadcrumb" className="mb-5 text-sm text-walnut/60">
          <Link href="/shop" className="hover:underline">Shop</Link> / <Link href={`/shop?category=${product.category}`} className="hover:underline">{product.category}</Link> / {product.name}
        </nav>
        <article className="grid gap-10 lg:grid-cols-[1.25fr_1fr]">
          <div className="relative self-start overflow-hidden rounded-3xl bg-linen">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={product.imageUrl} alt={product.name} className="w-full" />
            <div className="absolute right-4 top-4"><WishlistButton productId={product.id} name={product.name} /></div>
          </div>
          <div className="lg:py-4">
            <p className="eyebrow">{product.category}</p>
            <h1 className="mt-3 text-4xl">{product.name}</h1>
            {reviews.length > 0 && (
              <a href="#reviews" className="mt-2 block text-sm"><span className="text-brass">{stars(Math.round(average))}</span> {average.toFixed(1)} ({reviews.length})</a>
            )}
            <p className="mt-4 text-3xl font-bold">{rupees(product.price)}</p>
            <p className="mt-5 leading-8 text-walnut/75">{product.description}</p>
            <LiveStock key={product.id} productId={product.id} initialStock={product.stock} />
            <AddToCart productId={product.id} />
            <dl className="mt-8 divide-y divide-sand border-y border-sand text-sm">
              {[["Delivery", "Usually 4 to 8 days. Free from ₹25,000."], ["Payment", "Cash on delivery."], ["Cancelling", "Free until we confirm your order."]].map(([term, text]) => (
                <div key={term} className="grid grid-cols-[7rem_1fr] py-3"><dt className="font-bold">{term}</dt><dd className="text-walnut/70">{text}</dd></div>
              ))}
            </dl>
          </div>
        </article>
      </div>

      <section id="reviews" className="grid gap-8 lg:grid-cols-[1.25fr_1fr]">
        <div>
          <h2 className="heading mb-5">Reviews</h2>
          {reviews.length === 0 && <p className="text-walnut/65">No reviews yet. Customers can write one once their order is delivered.</p>}
          <ul className="divide-y divide-sand">
            {reviews.map((r) => (
              <li key={r.id} className="py-4">
                <p className="text-brass" aria-label={`${r.rating} out of 5`}>{stars(r.rating)}</p>
                <p className="mt-1 whitespace-pre-wrap">{r.body}</p>
                <p className="mt-1 text-xs text-walnut/55">{r.author} · {date(r.createdAt)} · bought here</p>
              </li>
            ))}
          </ul>
        </div>
        <ReviewForm productId={product.id} />
      </section>

      <section>
        <h2 className="heading mb-8">You may also like</h2>
        <ul className="grid gap-x-5 gap-y-10 sm:grid-cols-2 lg:grid-cols-4">
          {related.map((p) => <ProductCard key={p.id} product={p} />)}
        </ul>
      </section>
    </div>
  );
}
