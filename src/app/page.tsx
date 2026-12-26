import Link from "next/link";
import { connection } from "next/server";
import { Suspense } from "react";
import { listProducts } from "@/lib/catalog";
import { rupees } from "@/lib/format";
import { CATEGORIES } from "@/types";

export default function Home({ searchParams }: PageProps<"/">) {
  return (
    <>
      <section className="mb-8 rounded-3xl bg-walnut px-8 py-12 text-cream">
        <h1 className="text-3xl font-bold sm:text-4xl">Furniture that feels like home</h1>
        <p className="mt-3 max-w-xl text-sand">Solid wood and honest fabrics, delivered to your door.</p>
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
              <img src={p.imageUrl} alt={p.name} className="aspect-4/3 w-full rounded-xl object-cover" />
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
