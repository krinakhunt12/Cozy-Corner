import type { Metadata } from "next";
import Form from "next/form";
import Link from "next/link";
import { connection } from "next/server";
import { Suspense } from "react";
import { ProductCard } from "@/components/product-card";
import { listProducts } from "@/lib/catalog";
import { CATEGORIES } from "@/types";

export const metadata: Metadata = { title: "Shop" };

export default function ShopPage({ searchParams }: PageProps<"/shop">) {
  return (
    <>
      <div className="mb-8 rounded-3xl bg-linen px-6 py-10 text-center">
        <p className="eyebrow">The collection</p>
        <h1 className="mt-3 text-4xl sm:text-5xl">Shop furniture</h1>
      </div>
      <Suspense fallback={<p>Loading the collection…</p>}>
        <Catalogue searchParams={searchParams} />
      </Suspense>
    </>
  );
}

async function Catalogue({ searchParams }: Pick<PageProps<"/shop">, "searchParams">) {
  await connection();
  const params = await searchParams;
  const one = (value: string | string[] | undefined) => (typeof value === "string" ? value : "");
  const category = CATEGORIES.find((c) => c === one(params.category));
  const q = one(params.q).trim().slice(0, 80);
  const sort = one(params.sort);

  const words = q.toLowerCase().split(/\s+/).filter(Boolean);
  const shown = (await listProducts()).filter((p) => {
    const text = `${p.name} ${p.category} ${p.description}`.toLowerCase();
    return (!category || p.category === category) && words.every((w) => text.includes(w));
  });
  if (sort === "price-low") shown.sort((a, b) => a.price - b.price);
  if (sort === "price-high") shown.sort((a, b) => b.price - a.price);

  const categoryHref = (c?: string) => {
    const query = new URLSearchParams();
    if (c) query.set("category", c);
    if (q) query.set("q", q);
    if (sort) query.set("sort", sort);
    return query.size ? `/shop?${query}` : "/shop";
  };

  return (
    <>
      <nav aria-label="Categories" className="mb-4 flex gap-2 overflow-x-auto pb-1">
        {[undefined, ...CATEGORIES].map((c) => (
          <Link key={c ?? "All"} href={categoryHref(c)} scroll={false} className={`chip shrink-0 ${category === c ? "chip-on" : ""}`}>{c ?? "All"}</Link>
        ))}
      </nav>
      {/* The key resets the fields when the address changes. */}
      <Form key={`${q}|${sort}`} action="/shop" scroll={false} className="mb-8 flex flex-wrap gap-2">
        <input className="field min-w-0 flex-1" type="search" name="q" defaultValue={q} maxLength={80} placeholder="Search furniture" aria-label="Search furniture" />
        {category && <input type="hidden" name="category" value={category} />}
        <select className="field w-auto!" name="sort" defaultValue={sort} aria-label="Sort by">
          <option value="">Featured</option>
          <option value="price-low">Price: low to high</option>
          <option value="price-high">Price: high to low</option>
        </select>
        <button className="btn">Search</button>
      </Form>
      <p className="mb-4 text-sm text-walnut/60">{shown.length} {shown.length === 1 ? "piece" : "pieces"}</p>
      {shown.length === 0 && (
        <p>{q ? `Nothing matches “${q}”.` : "Nothing here yet."} <Link href="/shop" className="underline">See everything</Link></p>
      )}
      <ul className="grid gap-x-5 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
        {shown.map((p) => <ProductCard key={p.id} product={p} />)}
      </ul>
    </>
  );
}
