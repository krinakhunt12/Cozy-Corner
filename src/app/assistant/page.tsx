"use client";
import { useState } from "react";
import { api, json } from "@/lib/api";
import { CATALOGUE_ONLY, type AssistantResponse } from "@/types";

export default function AssistantPage() {
  const [answer, setAnswer] = useState("");
  const [basic, setBasic] = useState(false);
  const [busy, setBusy] = useState(false);

  async function ask(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const question = String(new FormData(event.currentTarget).get("question"));
    setBusy(true);
    try {
      const reply = await api<AssistantResponse>("/api/assistant", json("POST", { question }));
      setAnswer(reply.answer);
      setBasic(reply.model === CATALOGUE_ONLY);
    } catch (e) {
      setAnswer((e as Error).message);
      setBasic(false);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="card mx-auto max-w-xl">
      <h1 className="mb-2 text-2xl font-bold">Ask our furniture assistant</h1>
      <p className="mb-4 text-sm">For example: “What should I buy for a small study corner under ₹20,000?”</p>
      <form onSubmit={ask} className="space-y-3">
        <textarea className="field" name="question" minLength={3} maxLength={500} required />
        <button className="btn" disabled={busy}>{busy ? "Thinking…" : "Ask"}</button>
      </form>
      <p role="status" className="mt-4 whitespace-pre-wrap">{answer}</p>
      {basic && <p className="mt-2 text-xs text-walnut/60">A quick match from our catalogue, by type and budget.</p>}
    </div>
  );
}
