import "server-only";
import Anthropic from "@anthropic-ai/sdk";
import { neon } from "@neon/ai-sdk-provider";
import { generateText } from "ai";
import { CATALOGUE_ONLY, type AssistantResponse, type ChatMessage, type ProductView } from "@/types";
import { listProducts } from "./catalog";
import { suggest } from "./suggest";

// Tried in order: Claude (needs ANTHROPIC_API_KEY or an `ant auth login`), then the Neon AI Gateway,
// then a plain catalogue match so the page always answers.
const CLAUDE_MODEL = process.env.CLAUDE_MODEL || "claude-opus-5-6";
const GATEWAY_MODEL = process.env.AI_MODEL || "gpt-oss-20b";

const instructions = (products: ProductView[]) =>
  [
    "You are the shop assistant of Cozy Corner, a furniture store in India.",
    "Recommend only products in the catalogue below, using their exact names and prices.",
    "Do not invent sizes, materials, offers or policies. Delivery is free from ₹25,000 and payment is cash on delivery.",
    "Reply in plain text without markdown, in under 120 words.",
    "",
    "Catalogue:",
    ...products.map((p) => `${p.name} (${p.category}) ₹${p.price}, ${p.stock} in stock: ${p.description}`),
  ].join("\n");

async function askClaude(system: string, messages: ChatMessage[]) {
  const client = new Anthropic({ timeout: 45_000, maxRetries: 1 });
  const response = await client.beta.messages.create({
    model: CLAUDE_MODEL,
    max_tokens: 16000,
    system,
    messages,
    output_config: { effort: "low" }, // short shop answers: keep them quick and cheap
    // A declined request is retried on a fallback model. Haiku has none.
    ...(CLAUDE_MODEL.includes("haiku") ? {} : { betas: ["server-side-fallback-2026-07-01"], fallbacks: "default" as const }),
  });
  if (response.stop_reason === "refusal") return "Sorry, I can't help with that. Ask me about our furniture.";
  const text = response.content.flatMap((block) => (block.type === "text" ? [block.text] : [])).join("").trim();
  if (!text) throw new Error(`No text in the reply (stop reason ${response.stop_reason})`);
  return text;
}

async function askGateway(system: string, messages: ChatMessage[]) {
  const { text } = await generateText({ model: neon(GATEWAY_MODEL), system, messages, maxOutputTokens: 600 });
  if (!text) throw new Error("Empty reply");
  return text;
}

/** Products named in the answer, in the order they are mentioned. */
function mentioned(answer: string, products: ProductView[]) {
  const text = answer.toLowerCase();
  return products
    .map((product) => ({ product, at: text.indexOf(product.name.toLowerCase()) }))
    .filter((m) => m.at >= 0)
    .sort((a, b) => a.at - b.at)
    .slice(0, 4)
    .map((m) => m.product);
}

export async function askAssistant(history: ChatMessage[]): Promise<AssistantResponse> {
  const products = await listProducts();
  const system = instructions(products);
  // The API expects the conversation to open with the customer.
  const messages = history.slice(history.findIndex((m) => m.role === "user"));
  const reply = (answer: string, model: string) => ({ answer, model, products: mentioned(answer, products) });

  for (const [ask, model] of [[askClaude, CLAUDE_MODEL], [askGateway, GATEWAY_MODEL]] as const) {
    try {
      return reply(await ask(system, messages), model);
    } catch (error) {
      console.warn(`${model} unavailable:`, error instanceof Error ? error.message.slice(0, 200) : error);
    }
  }
  return reply(suggest(messages.at(-1)!.content, products), CATALOGUE_ONLY);
}
