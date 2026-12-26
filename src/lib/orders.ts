import "server-only";
import { and, desc, eq, gte, inArray, sql } from "drizzle-orm";
import { db } from "@/db";
import { cartItems, orderItems, orders, products } from "@/db/schema";
import { NEXT_STATUSES, type CheckoutInput, type CheckoutResponse, type OrderStatus, type OrderWithItems } from "@/types";
import { getCart } from "./catalog";
import { quoteDelivery } from "./delivery";

/** An expected checkout failure whose message is safe to show to the customer. */
export class CheckoutError extends Error {
  constructor(
    public status: number,
    message: string,
  ) {
    super(message);
  }
}

export async function placeOrder(userId: string, input: CheckoutInput): Promise<CheckoutResponse> {
  const cart = await getCart(userId);
  if (cart.lines.length === 0) throw new CheckoutError(400, "Your cart is empty");
  const quote = await quoteDelivery(cart.subtotal, input.pincode);

  return db.transaction(async (tx) => {
    // Deleting first claims the cart, so a double-submitted checkout cannot order it twice.
    const lines = await tx.delete(cartItems).where(eq(cartItems.userId, userId)).returning();
    lines.sort((a, b) => a.productId - b.productId); // one lock order, so checkouts cannot deadlock

    const items: { productId: number; name: string; unitPrice: number; quantity: number }[] = [];
    for (const line of lines) {
      // The stock test and the decrement are one statement, so the last piece cannot be sold twice.
      const [product] = await tx
        .update(products)
        .set({ stock: sql`${products.stock} - ${line.quantity}` })
        .where(and(eq(products.id, line.productId), gte(products.stock, line.quantity)))
        .returning({ name: products.name, price: products.price });
      if (!product) throw new CheckoutError(409, "One of your items no longer has enough stock");
      items.push({ productId: line.productId, name: product.name, unitPrice: product.price, quantity: line.quantity });
    }

    const subtotal = items.reduce((sum, i) => sum + i.unitPrice * i.quantity, 0);
    if (subtotal !== cart.subtotal) throw new CheckoutError(409, "Your cart changed. Please review it and try again");

    const total = subtotal + quote.fee;
    const [order] = await tx
      .insert(orders)
      .values({ userId, ...input, subtotal, deliveryFee: quote.fee, total })
      .returning({ id: orders.id });
    await tx.insert(orderItems).values(items.map((i) => ({ ...i, orderId: order.id })));
    return { orderId: order.id, total, deliveryFee: quote.fee, etaDays: quote.etaDays };
  });
}

export async function listOrders(userId: string): Promise<OrderWithItems[]> {
  const rows = await db.select().from(orders).where(eq(orders.userId, userId)).orderBy(desc(orders.id));
  if (rows.length === 0) return [];
  const items = await db
    .select()
    .from(orderItems)
    .where(inArray(orderItems.orderId, rows.map((o) => o.id)));
  return rows.map((order) => ({ ...order, items: items.filter((i) => i.orderId === order.id) }));
}

/**
 * Moves an order to a new status; cancelling puts the pieces back in stock.
 * Pass `ownerId` for a customer, who may only cancel their own order before it is confirmed.
 */
export async function changeOrderStatus(orderId: number, status: OrderStatus, ownerId?: string) {
  await db.transaction(async (tx) => {
    const owned = ownerId ? and(eq(orders.id, orderId), eq(orders.userId, ownerId)) : eq(orders.id, orderId);
    // The row lock makes two simultaneous changes queue up, so stock is returned only once.
    const [order] = await tx.select({ status: orders.status }).from(orders).where(owned).for("update");
    if (!order) throw new CheckoutError(404, "Order not found");
    const from = order.status as OrderStatus;
    if (ownerId && from !== "placed") throw new CheckoutError(409, "This order can no longer be cancelled");
    if (!NEXT_STATUSES[from]?.includes(status)) throw new CheckoutError(409, `A ${from} order cannot become ${status}`);
    await tx.update(orders).set({ status }).where(eq(orders.id, orderId));
    if (status !== "cancelled") return;
    const items = await tx.select().from(orderItems).where(eq(orderItems.orderId, orderId));
    items.sort((a, b) => (a.productId ?? 0) - (b.productId ?? 0)); // same lock order as checkout
    for (const item of items) {
      if (item.productId === null) continue; // the product has since been deleted
      await tx.update(products).set({ stock: sql`${products.stock} + ${item.quantity}` }).where(eq(products.id, item.productId));
    }
  });
}
