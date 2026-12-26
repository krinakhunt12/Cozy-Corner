import Link from "next/link";

export default function NotFound() {
  return (
    <div className="py-16 text-center">
      <h1 className="text-3xl font-semibold">We could not find that page</h1>
      <p className="mt-3">It may have been moved, or the product is no longer sold.</p>
      <Link href="/" className="btn mt-6 inline-block">Back to the shop</Link>
    </div>
  );
}
