"use client";
import Link from "next/link";
import { useState } from "react";
import { UserNav } from "./user-nav";

const LINKS = [
  ["/shop", "Shop"],
  ["/corner", "Build your corner"],
  ["/assistant", "Ask us"],
  ["/contact", "Contact"],
] as const;

const icon = (d: string) => (
  <svg aria-hidden viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
    <path d={d} />
  </svg>
);

export function SiteHeader() {
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);

  return (
    <header className="sticky top-0 z-20 border-b border-sand bg-cream/95 backdrop-blur">
      <p className="bg-walnut px-4 py-1.5 text-center text-xs font-medium tracking-wide text-linen">Free delivery from ₹25,000 · Cash on delivery across India</p>
      <div className="mx-auto flex max-w-7xl items-center gap-3 px-4 py-3 sm:px-6">
        <button className="cursor-pointer lg:hidden" aria-label="Menu" aria-expanded={open} aria-controls="main-menu" onClick={() => setOpen(!open)}>
          {icon(open ? "M6 6l12 12M18 6L6 18" : "M4 7h16M4 12h16M4 17h16")}
        </button>
        <Link href="/" onClick={close} className="font-display mr-auto flex items-center gap-2.5 text-xl font-semibold sm:text-2xl">
          <span aria-hidden className="inline-block h-8 w-6 rounded-t-full border-b-4 border-brass bg-oak" />
          Cozy Corner
        </Link>
        <nav aria-label="Main" className="mr-auto hidden gap-8 text-sm font-semibold lg:flex">
          {LINKS.map(([href, label]) => (
            <Link key={href} href={href} className="transition hover:text-oak">{label}</Link>
          ))}
        </nav>
        <Link href="/wishlist" onClick={close} aria-label="Wishlist" className="p-1 hover:text-oak">
          {icon("M12 20s-7.5-4.6-7.5-10.2A4.3 4.3 0 0 1 12 7a4.3 4.3 0 0 1 7.5 2.8C19.5 15.4 12 20 12 20Z")}
        </Link>
        <Link href="/cart" onClick={close} aria-label="Cart" className="p-1 hover:text-oak">{icon("M5 8h14l-1.2 11H6.2ZM9 8a3 3 0 0 1 6 0")}</Link>
        <div className="hidden text-sm font-semibold sm:block"><UserNav /></div>
      </div>
      {open && (
        <nav id="main-menu" aria-label="Menu" className="flex flex-col gap-4 border-t border-sand px-6 py-5 font-semibold lg:hidden">
          {[...LINKS, ["/orders", "Your orders"] as const].map(([href, label]) => (
            <Link key={href} href={href} onClick={close}>{label}</Link>
          ))}
          <div className="sm:hidden" onClick={close}><UserNav /></div>
        </nav>
      )}
    </header>
  );
}
