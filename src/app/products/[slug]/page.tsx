import { notFound } from "next/navigation";
import { connection } from "next/server";
import { Suspense } from "react";
import { AddToCart } from "@/components/add-to-cart";
import { LiveStock } from "@/components/live-stock";
import { findProduct } from "@/lib/catalog";
import { rupees } from "@/lib/format";

export default function ProductPage({ params }: PageProps<"/products/[slug]">) {
  return (
    <Suspense fallback={<p>Loading…</p>}>
      <ProductDetail params={params} />
    </Suspense>
  );
}

async function ProductDetail({ params }: Pick<PageProps<"/products/[slug]">, "params">) {
  await connection();
  const product = await findProduct((await params).slug);
  if (!product) notFound();

  return (
    <article className="grid gap-8 md:grid-cols-2">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={product.imageUrl} alt={product.name} className="w-full rounded-3xl border border-sand bg-white" />
      <div>
        <p className="text-xs uppercase tracking-wide text-oak">{product.category}</p>
        <h1 className="text-3xl font-bold">{product.name}</h1>
        <p className="mt-3 text-2xl font-bold">{rupees(product.price)}</p>
        <p className="mt-4 leading-7">{product.description}</p>
        <LiveStock key={product.id} productId={product.id} initialStock={product.stock} />
        <AddToCart productId={product.id} />
      </div>
    </article>
  );
}
