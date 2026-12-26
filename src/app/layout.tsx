import type { Metadata } from "next";
import { Fraunces, Manrope } from "next/font/google";
import Link from "next/link";
import { SiteHeader } from "@/components/site-header";
import "./globals.css";

const display = Fraunces({ subsets: ["latin"], variable: "--font-fraunces" });
const body = Manrope({ subsets: ["latin"], variable: "--font-manrope" });

export const metadata: Metadata = {
  title: { default: "Cozy Corner | Furniture for the spot you love", template: "%s | Cozy Corner" },
  description: "Sofas, chairs, tables, beds, storage and lighting, delivered across India.",
};

const COLUMNS = [
  { title: "Shop", links: [["/shop", "All furniture"], ["/shop?category=Sofas", "Sofas"], ["/shop?category=Beds", "Beds"], ["/shop?category=Lighting", "Lighting"]] },
  { title: "Your account", links: [["/account", "Sign in"], ["/orders", "Orders"], ["/wishlist", "Wishlist"], ["/cart", "Cart"]] },
  { title: "Help", links: [["/delivery", "Delivery and payment"], ["/contact", "Contact us"], ["/assistant", "Ask our assistant"], ["/about", "About us"]] },
];

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${display.variable} ${body.variable}`} data-scroll-behavior="smooth">
      <body className="flex min-h-screen flex-col antialiased">
        <SiteHeader />
        <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-8 sm:px-6">{children}</main>
        <footer className="mt-12 bg-walnut text-linen">
          <div className="mx-auto grid max-w-7xl gap-10 px-6 py-14 sm:grid-cols-2 lg:grid-cols-4">
            <div>
              <p className="font-display text-2xl">Cozy Corner</p>
              <p className="mt-3 max-w-xs text-sm leading-6 text-linen/70">A home does not have to be furnished all at once. Start with one corner.</p>
            </div>
            {COLUMNS.map((column) => (
              <nav key={column.title} aria-label={column.title} className="flex flex-col gap-2.5 text-sm">
                <p className="mb-1 text-xs font-bold uppercase tracking-[0.2em] text-brass">{column.title}</p>
                {column.links.map(([href, label]) => (
                  <Link key={href} href={href} className="text-linen/80 transition hover:text-white">{label}</Link>
                ))}
              </nav>
            ))}
          </div>
          <p className="border-t border-white/10 py-5 text-center text-xs text-linen/50">Cozy Corner · Delivered across India</p>
        </footer>
      </body>
    </html>
  );
}
