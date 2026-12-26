import { ProductForm } from "@/components/product-form";
import { requireAdminPage } from "@/lib/auth/session";

export default async function NewProduct() {
  await requireAdminPage();
  return (
    <div className="space-y-4">
      <h1 className="text-3xl font-semibold">Add a product</h1>
      <ProductForm />
    </div>
  );
}
