import type { Metadata } from "next";
import { Fraunces, Nunito_Sans } from "next/font/google";
import Link from "next/link";
import { UserNav } from "@/components/user-nav";
import "./globals.css";

const display = Fraunces({ subsets: ["latin"], variable: "--font-fraunces" });
const body = Nunito_Sans({ subsets: ["latin"], variable: "--font-nunito" });

export const metadata: Metadata = {
  title: { default: "Cozy Corner | Furniture for the spot you love", template: "%s | Cozy Corner" },
  description: "Sofas, chairs, tables, beds, storage and lighting, delivered across India.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${display.variable} ${body.variable}`}>
      <body className="flex min-h-screen flex-col antialiased">
        <header className="sticky top-0 z-10 border-b border-sand bg-cream/90 backdrop-blur">
          <nav className="mx-auto flex max-w-6xl flex-wrap items-center gap-x-5 gap-y-3 px-4 py-4 text-sm font-medium">
            <Link href="/" className="font-display mr-auto flex w-full sm:w-auto items-center gap-2 text-xl font-semibold">
              <span aria-hidden className="inline-block h-7 w-6 rounded-t-full bg-oak" />
              Cozy Corner
            </Link>
            <Link href="/">Shop</Link>
            <Link href="/corner">Build your corner</Link>
            <Link href="/assistant">Ask us</Link>
            <Link href="/cart">Cart</Link>
            <Link href="/orders">Orders</Link>
            <UserNav />
          </nav>
        </header>
        <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8">{children}</main>
        <footer className="border-t border-sand bg-white">
          <div className="mx-auto grid max-w-6xl gap-6 px-4 py-8 text-sm sm:grid-cols-3">
            <div>
              <p className="font-display text-lg font-semibold">Cozy Corner</p>
              <p className="mt-1 text-walnut/70">Furniture for the spot you love, delivered across India.</p>
            </div>
            <nav aria-label="Shop" className="flex flex-col gap-1">
              <Link href="/">All furniture</Link>
              <Link href="/corner">Build your corner</Link>
              <Link href="/assistant">Ask our assistant</Link>
            </nav>
            <nav aria-label="Help" className="flex flex-col gap-1">
              <Link href="/delivery">Delivery and payment</Link>
              <Link href="/about">About us</Link>
              <Link href="/orders">Your orders</Link>
            </nav>
          </div>
        </footer>
      </body>
    </html>
  );
}
