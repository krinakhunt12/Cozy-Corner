import type { Metadata } from "next";

export const metadata: Metadata = { title: "Delivery and payment" };

// The figures mirror the quote in functions/shop-api.ts. Change both together.
export default function DeliveryPage() {
  return (
    <article className="mx-auto max-w-2xl space-y-4 leading-7">
      <h1 className="text-3xl font-semibold">Delivery and payment</h1>
      <h2 className="text-xl font-semibold">Delivery charges</h2>
      <p>Delivery is free on orders of ₹25,000 or more. Below that it costs between ₹549 and ₹949, depending on your pincode. The exact fee appears in your cart once you enter it.</p>
      <h2 className="text-xl font-semibold">Delivery time</h2>
      <p>Usually 4 to 8 days, depending on your pincode.</p>
      <h2 className="text-xl font-semibold">Payment</h2>
      <p>Cash on delivery.</p>
      <h2 className="text-xl font-semibold">Cancelling</h2>
      <p>You can cancel an order from the Orders page until we confirm it.</p>
    </article>
  );
}
