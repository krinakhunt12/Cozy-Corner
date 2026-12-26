import "server-only";
import { neon } from "@neon/ai-sdk-provider";
import { generateText } from "ai";
import { CATALOGUE_ONLY, type AssistantResponse } from "@/types";
import { listProducts } from "./catalog";
import { suggest } from "./suggest";

// Any model id from the branch's AI Gateway; override with AI_MODEL.
const MODEL = process.env.AI_MODEL || "gpt-oss-20b";

export async function askAssistant(question: string): Promise<AssistantResponse> {
  const products = await listProducts();
  const catalogue = products
    .map((p) => `${p.name} (${p.category}) ₹${p.price}, ${p.stock} in stock: ${p.description}`)
    .join("\n");
  try {
    const { text } = await generateText({
      model: neon(MODEL),
      system: `You are the shop assistant of a furniture store. Recommend only products from this catalogue, with their prices, in under 120 words.\n\n${catalogue}`,
      prompt: question,
      maxOutputTokens: 600,
    });
    return { answer: text, model: MODEL };
  } catch (error) {
    console.warn("AI model unavailable, answering from the catalogue:", error instanceof Error ? error.message : error);
    return { answer: suggest(question, products), model: CATALOGUE_ONLY };
  }
}
