import { z } from "zod";
import { CATEGORIES, ORDER_STATUSES } from "./catalog";

/** Runtime validation for everything that arrives from a browser. */
export const cartUpdateSchema = z.object({
  productId: z.int().positive(),
  quantity: z.int().min(0).max(20), // 0 removes the line
});

export const checkoutSchema = z.object({
  fullName: z.string().trim().min(2).max(100),
  phone: z.string().trim().regex(/^[0-9+ -]{8,15}$/, "Enter a valid phone number"),
  address: z.string().trim().min(10).max(500),
  pincode: z.string().trim().regex(/^[1-9][0-9]{5}$/, "Enter a 6-digit pincode"),
});

export const newProductSchema = z.object({
  name: z.string().trim().min(2).max(100),
  category: z.enum(CATEGORIES),
  description: z.string().trim().min(10).max(1000),
  price: z.coerce.number().int().positive(),
  stock: z.coerce.number().int().min(0),
});

export const assistantSchema = z.object({ question: z.string().trim().min(3).max(500) });

export type CartUpdate = z.infer<typeof cartUpdateSchema>;
export type CheckoutInput = z.infer<typeof checkoutSchema>;
export type NewProductInput = z.infer<typeof newProductSchema>;

export const orderStatusSchema = z.object({ status: z.enum(ORDER_STATUSES) });

/** `stockWas` is the stock the edit form was opened with, so a sale made meanwhile is not overwritten. */
export const editProductSchema = newProductSchema.extend({ stockWas: z.coerce.number().int().min(0) });
