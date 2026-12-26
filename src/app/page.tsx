import Form from "next/form";
import Link from "next/link";
import { connection } from "next/server";
import { Suspense } from "react";
import { HeroCorner } from "@/components/hero-corner";
import { listProducts } from "@/lib/catalog";
import { rupees } from "@/lib/format";
import { CATEGORIES } from "@/types";

export default function Home({ searchParams }: PageProps<"/">) {
  return (
    <>
      <section className="mb-10 grid items-center gap-8 overflow-hidden rounded-3xl bg-walnut px-8 pt-10 text-cream md:grid-cols-2">
        <div className="pb-10">
          <p className="text-sm font-semibold uppercase tracking-widest text-sand">One corner at a time</p>
          <h1 className="mt-3 text-4xl font-semibold leading-tight sm:text-5xl">Find the spot you never want to leave</h1>
          <p className="mt-4 max-w-md text-sand">A chair, a table and a warm light. Put your own corner together and see the total as you go.</p>
          <Link href="/corner" className="mt-6 inline-block rounded-full bg-oak px-6 py-3 font-semibold text-white">Build your corner</Link>
        </div>
        <HeroCorner />
      </section>
      <Suspense fallback={<p>Loading the collection…</p>}>
        <Catalogue searchParams={searchParams} />
      </Suspense>
    </>
  );
}

async function Catalogue({ searchParams }: Pick<PageProps<"/">, "searchParams">) {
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
    return query.size ? `/?${query}` : "/";
  };

  return (
    <>
      {/* The key resets the fields when the address changes. */}
      <Form key={`${q}|${sort}`} action="/" scroll={false} className="mb-4 flex flex-wrap gap-2">
        <input className="field min-w-0 flex-1" type="search" name="q" defaultValue={q} maxLength={80} placeholder="Search furniture" aria-label="Search furniture" />
        {category && <input type="hidden" name="category" value={category} />}
        <select className="field w-auto!" name="sort" defaultValue={sort} aria-label="Sort by">
          <option value="">Featured</option>
          <option value="price-low">Price: low to high</option>
          <option value="price-high">Price: high to low</option>
        </select>
        <button className="btn">Search</button>
      </Form>
      <nav aria-label="Categories" className="mb-6 flex flex-wrap gap-2 text-sm">
        {[undefined, ...CATEGORIES].map((c) => (
          <Link
            key={c ?? "All"}
            href={categoryHref(c)}
            scroll={false}
            className={`chip ${category === c ? "chip-on" : ""}`}
          >
            {c ?? "All"}
          </Link>
        ))}
      </nav>
      {shown.length === 0 && (
        <p>{q ? `Nothing matches “${q}”.` : "Nothing here yet."} <Link href="/" className="underline">See everything</Link></p>
      )}
      <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {shown.map((p) => (
          <li key={p.id} className="card transition hover:shadow-lg">
            <Link href={`/products/${p.slug}`}>
              {/* Served straight from the public Neon bucket. */}
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={p.imageUrl} alt={p.name} className="aspect-4/3 w-full rounded-t-[6rem] rounded-b-xl object-cover" />
              <p className="mt-3 text-xs uppercase tracking-wide text-oak">{p.category}</p>
              <h2 className="font-semibold">{p.name}</h2>
              <p className="mt-1 text-lg font-bold">{rupees(p.price)}</p>
              {p.stock === 0 && <p className="text-sm text-red-700">Sold out</p>}
            </Link>
          </li>
        ))}
      </ul>
    </>
  );
}
