import type { Category, ProductView } from "@/types";
import { rupees } from "./format";

// Answers from the catalogue alone, for when the AI model cannot be reached.

const WORDS: [Category, RegExp][] = [
  ["Sofas", /\b(sofas?|couch(es)?|loveseats?)\b/],
  ["Chairs", /\b(chairs?|seats?|seating)\b/],
  ["Tables", /\b(tables?|desks?(?! chair)|dining)\b/],
  ["Beds", /\b(beds?|bedroom)\b/],
  ["Storage", /\b(storage|wardrobes?|cabinets?|cupboards?)\b/],
  ["Lighting", /\b(lamps?|lights?|lighting)\b/],
];
const CORNER: Category[] = ["Chairs", "Tables", "Lighting"];

/** Reads "under ₹20,000", "below 20000" or "within 20k". */
function budgetIn(question: string) {
  const found = question.match(/(?:under|below|within|less than|upto|up to|budget(?: of| is)?|₹|rs\.?)\s*(?:₹|rs\.?)?\s*([\d,]+)\s*(k\b)?/);
  if (!found) return Infinity;
  return Number(found[1].replaceAll(",", "")) * (found[2] ? 1000 : 1) || Infinity;
}

const line = (p: ProductView) => `• ${p.name}, ${rupees(p.price)}`;

export function suggest(question: string, products: ProductView[]) {
  const text = question.toLowerCase();
  const budget = budgetIn(text);
  const named = WORDS.filter(([, words]) => words.test(text)).map(([category]) => category);
  const wanted = /\b(corner|study|reading)\b/.test(text) ? [...new Set([...CORNER, ...named])] : named;
  const inStock = products.filter((p) => p.stock > 0).sort((a, b) => a.price - b.price);
  if (inStock.length === 0) return "Everything is sold out right now. Please check back soon.";

  // Several kinds of furniture: the lowest-priced of each, with the total.
  if (wanted.length > 1) {
    const picks = wanted.flatMap((category) => inStock.find((p) => p.category === category) ?? []);
    const total = picks.reduce((sum, p) => sum + p.price, 0);
    const verdict = total > budget ? `That is above your ${rupees(budget)} budget, even with the lowest prices.` : "";
    return [`Here is a set to start with:`, ...picks.map(line), `Total ${rupees(total)}. ${verdict}`.trim()].join("\n");
  }

  const matching = wanted.length ? inStock.filter((p) => p.category === wanted[0]) : inStock;
  if (matching.length === 0) return `${wanted[0]} are sold out right now.`;
  const affordable = matching.filter((p) => p.price <= budget);
  if (affordable.length === 0) return `Nothing fits under ${rupees(budget)}. The closest is:\n${line(matching[0])}`;
  return ["You could look at:", ...affordable.slice(0, 3).map(line)].join("\n");
}
