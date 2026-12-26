import type { SealedLiveQuery } from "@neon/realtime/client";
import type { Order, OrderItem, ProductView, StockRow } from "./catalog";

/** Response shapes of the JSON API (see docs/API.md). */
export type ApiError = { error: string };

export type CartLine = { product: ProductView; quantity: number };
export type CartResponse = { lines: CartLine[]; subtotal: number };

export type DeliveryQuote = { pincode: string; subtotal: number; fee: number; etaDays: number };

export type OrderWithItems = Order & { items: OrderItem[] };
export type CheckoutResponse = { orderId: number; total: number; deliveryFee: number; etaDays: number };

export type StockQueryResponse = { url: string; query: SealedLiveQuery<StockRow> };
export type AssistantResponse = { answer: string; model: string; products: ProductView[] };

/** `model` in an AssistantResponse when no AI model answered. */
export const CATALOGUE_ONLY = "catalogue";
