import Link from "next/link";
import { connection } from "next/server";
import { Suspense } from "react";
import { HeroCorner } from "@/components/hero-corner";
import { ProductCard } from "@/components/product-card";
import { listProducts } from "@/lib/catalog";
import { CATEGORIES } from "@/types";

const PROMISES = [
  ["Free delivery from ₹25,000", "Below that, the exact fee shows as soon as you enter your pincode."],
  ["Pay when it arrives", "Cash on delivery, so nothing is charged while you are deciding."],
  ["Stock you can trust", "The count on each product updates live as pieces are sold."],
  ["Change your mind", "Cancel from your orders page any time before we confirm."],
];

export default function Home() {
  return (
    <div className="space-y-24">
      <section className="grid items-center gap-8 overflow-hidden rounded-[2rem] bg-linen px-6 pt-12 sm:px-12 lg:grid-cols-[1fr_1.05fr] lg:pt-0">
        <div className="lg:py-20">
          <p className="eyebrow">Furniture for Indian homes</p>
          <h1 className="mt-4 text-5xl leading-[1.05] sm:text-6xl">
            Find the spot you <em className="font-normal text-oak">never</em> want to leave
          </h1>
          <p className="mt-6 max-w-md text-lg leading-8 text-walnut/70">A chair, a table and a warm light. Put your own corner together and see the total as you go.</p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link href="/shop" className="btn">Shop the collection</Link>
            <Link href="/corner" className="btn-outline">Build your corner</Link>
          </div>
        </div>
        <HeroCorner />
      </section>

      <Suspense fallback={<p>Loading the collection…</p>}>
        <Collection />
      </Suspense>

      <section className="grid gap-px overflow-hidden rounded-3xl border border-sand bg-sand sm:grid-cols-2 lg:grid-cols-4">
        {PROMISES.map(([title, text]) => (
          <div key={title} className="bg-white p-6">
            <span aria-hidden className="mb-4 block h-6 w-5 rounded-t-full bg-brass" />
            <h3 className="text-lg">{title}</h3>
            <p className="mt-2 text-sm leading-6 text-walnut/65">{text}</p>
          </div>
        ))}
      </section>

      <section className="grid gap-6 lg:grid-cols-2">
        <div className="rounded-3xl bg-oak p-8 text-white sm:p-12">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-white/70">Three steps</p>
          <h2 className="heading mt-3">Build your corner</h2>
          <p className="mt-4 max-w-sm leading-7 text-white/85">Pick a seat, a table and a light. Watch the total and see when delivery becomes free.</p>
          <Link href="/corner" className="mt-8 inline-block rounded-full bg-white px-6 py-2.5 text-sm font-semibold text-walnut">Start building</Link>
        </div>
        <div className="rounded-3xl bg-walnut p-8 text-linen sm:p-12">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-brass">Shop assistant</p>
          <h2 className="heading mt-3">Not sure what fits?</h2>
          <p className="mt-4 max-w-sm leading-7 text-linen/75">Tell us the room and your budget. We will suggest pieces from the collection.</p>
          <Link href="/assistant" className="mt-8 inline-block rounded-full bg-brass px-6 py-2.5 text-sm font-semibold text-walnut">Ask us</Link>
        </div>
      </section>
    </div>
  );
}

async function Collection() {
  await connection();
  const products = await listProducts();
  const inStock = products.filter((p) => p.stock > 0);
  const newest = [...inStock].reverse().slice(0, 4);

  return (
    <>
      <section>
        <p className="eyebrow">Browse</p>
        <h2 className="heading mt-2 mb-8">Shop by room piece</h2>
        <ul className="grid grid-cols-2 gap-4 sm:grid-cols-3">
          {CATEGORIES.map((category) => {
            const cover = products.find((p) => p.category === category);
            return (
              <li key={category}>
                <Link href={`/shop?category=${category}`} className="group block text-center">
                  <div className="overflow-hidden rounded-t-[5rem] rounded-b-2xl bg-linen sm:rounded-t-[9rem]">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    {cover && <img src={cover.imageUrl} alt="" className="aspect-4/3 w-full object-cover transition duration-500 group-hover:scale-105" />}
                  </div>
                  <span className="font-display mt-3 block text-lg">{category}</span>
                </Link>
              </li>
            );
          })}
        </ul>
      </section>
      <section>
        <div className="mb-8 flex items-end justify-between gap-4">
          <div>
            <p className="eyebrow">Just in</p>
            <h2 className="heading mt-2">New in the shop</h2>
          </div>
          <Link href="/shop" className="text-sm font-semibold underline underline-offset-4">View all {products.length}</Link>
        </div>
        <ul className="grid gap-x-5 gap-y-10 sm:grid-cols-2 lg:grid-cols-4">
          {newest.map((p) => <ProductCard key={p.id} product={p} />)}
        </ul>
      </section>
    </>
  );
}
