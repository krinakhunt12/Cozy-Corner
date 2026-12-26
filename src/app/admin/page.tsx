"use client";
import Link from "next/link";
import { useState } from "react";
import { api } from "@/lib/api";
import { CATEGORIES, type ProductView } from "@/types";

/** The server checks the admin role; this page is only the form. */
export default function AdminPage() {
  const [added, setAdded] = useState<ProductView | null>(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    setBusy(true);
    setError("");
    setAdded(null);
    try {
      setAdded(await api<ProductView>("/api/products", { method: "POST", body: new FormData(form) }));
      form.reset();
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="card mx-auto max-w-md">
      <h1 className="mb-4 text-2xl font-bold">Add a product</h1>
      <form onSubmit={submit} className="space-y-3">
        <input className="field" name="name" placeholder="Name" required />
        <select className="field" name="category">
          {CATEGORIES.map((c) => <option key={c}>{c}</option>)}
        </select>
        <textarea className="field" name="description" placeholder="Description" minLength={10} required />
        <input className="field" name="price" type="number" min={1} placeholder="Price (₹)" required />
        <input className="field" name="stock" type="number" min={0} placeholder="Stock" required />
        <input className="field" name="image" type="file" accept="image/jpeg,image/png,image/webp" required />
        {error && <p role="alert" className="text-sm text-red-700">{error}</p>}
        {added && <p role="status" className="text-sm">Added <Link href={`/products/${added.slug}`} className="underline">{added.name}</Link></p>}
        <button className="btn w-full" disabled={busy}>Add product</button>
      </form>
    </div>
  );
}
