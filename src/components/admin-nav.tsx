"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";

const LINKS = [
  ["/admin", "Dashboard"],
  ["/admin/products", "Products"],
  ["/admin/orders", "Orders"],
  ["/admin/customers", "Customers"],
  ["/admin/reviews", "Reviews"],
  ["/admin/enquiries", "Enquiries"],
] as const;

export function AdminNav() {
  const path = usePathname();
  return (
    <nav aria-label="Admin" className="flex gap-2 overflow-x-auto text-sm font-semibold md:flex-col">
      {LINKS.map(([href, label]) => {
        const active = href === "/admin" ? path === href : path.startsWith(href);
        return (
          <Link key={href} href={href} aria-current={active ? "page" : undefined} className={`rounded-full px-4 py-2 ${active ? "bg-walnut text-white" : "hover:bg-sand"}`}>
            {label}
          </Link>
        );
      })}
    </nav>
  );
}
