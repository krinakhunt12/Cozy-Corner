import type { Metadata } from "next";
import Link from "next/link";
import { UserNav } from "@/components/user-nav";
import "./globals.css";

export const metadata: Metadata = {
  title: "Woodnest Furniture",
  description: "Sofas, chairs, tables, beds, storage and lighting, delivered across India.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en">
      <body className="flex min-h-screen flex-col antialiased">
        <header className="border-b border-sand bg-white">
          <nav className="mx-auto flex max-w-6xl flex-wrap items-center gap-x-6 gap-y-2 px-4 py-4 text-sm font-medium">
            <Link href="/" className="mr-auto text-xl font-bold tracking-tight">
              Woodnest<span className="text-oak">.</span>
            </Link>
            <Link href="/">Shop</Link>
            <Link href="/assistant">Ask us</Link>
            <Link href="/cart">Cart</Link>
            <Link href="/orders">Orders</Link>
            <UserNav />
          </nav>
        </header>
        <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8">{children}</main>
        <footer className="border-t border-sand py-6 text-center text-xs text-walnut/60">
          Woodnest Furniture · Free delivery above ₹25,000
        </footer>
      </body>
    </html>
  );
}
