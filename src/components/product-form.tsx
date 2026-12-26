"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { api } from "@/lib/api";
import { CATEGORIES, type ProductView } from "@/types";

/** Adds a product, or edits one when `product` is given. The server checks the admin role. */
export function ProductForm({ product }: { product?: ProductView }) {
  const router = useRouter();
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const body = new FormData(event.currentTarget);
    setBusy(true);
    setError("");
    try {
      const url = product ? `/api/admin/products/${product.id}` : "/api/products";
      await api<ProductView>(url, { method: product ? "PATCH" : "POST", body });
      router.push("/admin/products");
      router.refresh();
    } catch (e) {
      setError((e as Error).message);
      setBusy(false);
    }
  }

  return (
    <form onSubmit={submit} className="card max-w-xl space-y-4">
      <label className="label">Name<input className="field" name="name" defaultValue={product?.name} minLength={2} maxLength={100} required /></label>
      <label className="label">Category
        <select className="field" name="category" defaultValue={product?.category}>
          {CATEGORIES.map((c) => <option key={c}>{c}</option>)}
        </select>
      </label>
      <label className="label">Description<textarea className="field" name="description" rows={4} defaultValue={product?.description} minLength={10} maxLength={1000} required /></label>
      <div className="grid grid-cols-2 gap-4">
        <label className="label">Price (₹)<input className="field" name="price" type="number" min={1} step={1} defaultValue={product?.price} required /></label>
        <label className="label">Stock<input className="field" name="stock" type="number" min={0} step={1} defaultValue={product?.stock} required /></label>
      </div>
      {product && <input type="hidden" name="stockWas" value={product.stock} />}
      <label className="label">{product ? "New photo (optional)" : "Photo"}
        <input className="field" name="image" type="file" accept="image/jpeg,image/png,image/webp" required={!product} />
        <span className="font-normal text-walnut/60">JPEG, PNG or WebP, up to 4 MB</span>
      </label>
      {error && <p role="alert" className="text-sm text-red-700">{error}</p>}
      <button className="btn" disabled={busy}>{busy ? "Saving…" : product ? "Save changes" : "Add product"}</button>
    </form>
  );
}
