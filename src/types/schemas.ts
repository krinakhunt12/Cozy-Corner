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

/** The chat so far; the newest message is the customer's question. */
export const assistantSchema = z.object({
  messages: z
    .array(z.object({ role: z.enum(["user", "assistant"]), content: z.string().trim().min(1).max(2000) }))
    .min(1)
    .max(12)
    .refine((m) => m.at(-1)!.role === "user" && m.at(-1)!.content.length >= 3 && m.at(-1)!.content.length <= 500),
});

export const wishlistSchema = z.object({ productId: z.int().positive(), saved: z.boolean() });

export const reviewSchema = z.object({
  productId: z.int().positive(),
  rating: z.int().min(1).max(5),
  body: z.string().trim().min(5, "Write at least 5 characters").max(1000),
});

export const enquirySchema = z.object({
  name: z.string().trim().min(2, "Enter your name").max(100),
  email: z.email("Enter a valid email").max(200),
  message: z.string().trim().min(10, "Tell us a little more").max(2000),
});

export type ChatMessage = z.infer<typeof assistantSchema>["messages"][number];

export type CartUpdate = z.infer<typeof cartUpdateSchema>;
export type CheckoutInput = z.infer<typeof checkoutSchema>;
export type NewProductInput = z.infer<typeof newProductSchema>;

export const orderStatusSchema = z.object({ status: z.enum(ORDER_STATUSES) });

/** `stockWas` is the stock the edit form was opened with, so a sale made meanwhile is not overwritten. */
export const editProductSchema = newProductSchema.extend({ stockWas: z.coerce.number().int().min(0) });
