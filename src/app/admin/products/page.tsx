import Link from "next/link";
import { ActionButton } from "@/components/action-button";
import { requireAdminPage } from "@/lib/auth/session";
import { listProducts } from "@/lib/catalog";
import { rupees } from "@/lib/format";

export default async function AdminProducts() {
  await requireAdminPage();
  const products = await listProducts();

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-4">
        <h1 className="mr-auto text-3xl font-semibold">Products</h1>
        <Link href="/admin/products/new" className="btn">Add product</Link>
      </div>
      <div className="card overflow-x-auto">
        <table className="table">
          <thead><tr><th>Product</th><th>Category</th><th>Price</th><th>Stock</th><th><span className="sr-only">Actions</span></th></tr></thead>
          <tbody>
            {products.map((p) => (
              <tr key={p.id}>
                <td>
                  <span className="flex items-center gap-3">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={p.imageUrl} alt="" className="h-10 w-12 rounded object-cover" />
                    <Link href={`/products/${p.slug}`} className="underline">{p.name}</Link>
                  </span>
                </td>
                <td>{p.category}</td>
                <td>{rupees(p.price)}</td>
                <td className={p.stock === 0 ? "font-semibold text-red-700" : ""}>{p.stock}</td>
                <td>
                  <span className="flex justify-end gap-3">
                    <Link href={`/admin/products/${p.id}`} className="font-semibold underline">Edit</Link>
                    <ActionButton url={`/api/admin/products/${p.id}`} method="DELETE" confirm={`Delete “${p.name}”? This cannot be undone.`} className="cursor-pointer font-semibold text-red-700 underline disabled:opacity-50">
                      Delete
                    </ActionButton>
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {products.length === 0 && <p className="p-3 text-sm">No products yet.</p>}
      </div>
    </div>
  );
}
