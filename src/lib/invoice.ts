import type { OrderWithItems } from "@/types";
import { rupees } from "./format";

// Names and addresses are typed by customers, so they are escaped before going into HTML.
const esc = (text: string) => text.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

export function invoiceHtml(order: OrderWithItems) {
  const rows = order.items
    .map((i) => `<tr><td>${esc(i.name)}</td><td>${i.quantity}</td><td>${rupees(i.unitPrice * i.quantity)}</td></tr>`)
    .join("");
  return `<!doctype html><meta charset="utf-8"><title>Invoice ${order.id}</title>
<style>body{font-family:sans-serif;max-width:40rem;margin:2rem auto}table{width:100%;border-collapse:collapse}td,th{border-bottom:1px solid #ddd;padding:6px;text-align:left}</style>
<h1>Cozy Corner</h1>
<p>Invoice for order #${order.id}, ${order.createdAt.toLocaleDateString("en-IN")}</p>
<p>${esc(order.fullName)}<br>${esc(order.address)}<br>${esc(order.pincode)}<br>${esc(order.phone)}</p>
<table><tr><th>Item</th><th>Qty</th><th>Amount</th></tr>${rows}</table>
<p>Subtotal ${rupees(order.subtotal)}<br>Delivery ${rupees(order.deliveryFee)}<br><strong>Total ${rupees(order.total)}</strong></p>
<p>${order.status === "cancelled" ? "<strong>This order was cancelled.</strong>" : "Payment: cash on delivery"}</p>`;
}
