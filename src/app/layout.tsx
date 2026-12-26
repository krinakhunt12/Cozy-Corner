import type { Metadata } from "next";
import { Fraunces, Nunito_Sans } from "next/font/google";
import Link from "next/link";
import { UserNav } from "@/components/user-nav";
import "./globals.css";

const display = Fraunces({ subsets: ["latin"], variable: "--font-fraunces" });
const body = Nunito_Sans({ subsets: ["latin"], variable: "--font-nunito" });

export const metadata: Metadata = {
  title: "Cozy Corner | Furniture for the spot you love",
  description: "Sofas, chairs, tables, beds, storage and lighting, delivered across India.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${display.variable} ${body.variable}`}>
      <body className="flex min-h-screen flex-col antialiased">
        <header className="sticky top-0 z-10 border-b border-sand bg-cream/90 backdrop-blur">
          <nav className="mx-auto flex max-w-6xl flex-wrap items-center gap-x-6 gap-y-2 px-4 py-4 text-sm font-medium">
            <Link href="/" className="font-display mr-auto flex items-center gap-2 text-xl font-semibold">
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
        <footer className="border-t border-sand py-6 text-center text-xs text-walnut/60">
          Cozy Corner · Free delivery above ₹25,000
        </footer>
      </body>
    </html>
  );
}
