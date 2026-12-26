import { notFound } from "next/navigation";
import { ProductForm } from "@/components/product-form";
import { requireAdminPage } from "@/lib/auth/session";
import { listProducts } from "@/lib/catalog";

export default async function EditProduct({ params }: PageProps<"/admin/products/[id]">) {
  await requireAdminPage();
  const id = Number((await params).id);
  const product = (await listProducts()).find((p) => p.id === id);
  if (!product) notFound();
  return (
    <div className="space-y-4">
      <h1 className="text-3xl font-semibold">Edit {product.name}</h1>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={product.imageUrl} alt="" className="h-32 rounded-xl border border-sand" />
      <ProductForm key={`${product.id}-${product.stock}`} product={product} />
    </div>
  );
}
