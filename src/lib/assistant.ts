import "server-only";
import { neon } from "@neon/ai-sdk-provider";
import { generateText } from "ai";
import type { AssistantResponse } from "@/types";
import { listProducts } from "./catalog";

// Any model id from the branch's AI Gateway; override with AI_MODEL.
const MODEL = process.env.AI_MODEL || "gpt-oss-20b";

export async function askAssistant(question: string): Promise<AssistantResponse> {
  const catalogue = (await listProducts())
    .map((p) => `${p.name} (${p.category}) ₹${p.price}, ${p.stock} in stock: ${p.description}`)
    .join("\n");
  const { text } = await generateText({
    model: neon(MODEL),
    system: `You are the shop assistant of a furniture store. Recommend only products from this catalogue, with their prices, in under 120 words.\n\n${catalogue}`,
    prompt: question,
    maxOutputTokens: 600,
  });
  return { answer: text, model: MODEL };
}
