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
  const { category } = await searchParams;
  const all = await listProducts();
  const shown = typeof category === "string" ? all.filter((p) => p.category === category) : all;

  return (
    <>
      <nav aria-label="Categories" className="mb-6 flex flex-wrap gap-2 text-sm">
        {[undefined, ...CATEGORIES].map((c) => (
          <Link
            key={c ?? "All"}
            href={c ? `/?category=${c}` : "/"}
            className={`rounded-full border px-4 py-1.5 ${category === c ? "border-walnut bg-walnut text-white" : "border-sand bg-white"}`}
          >
            {c ?? "All"}
          </Link>
        ))}
      </nav>
      {shown.length === 0 && <p>Nothing here yet.</p>}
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
