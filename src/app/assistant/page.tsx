"use client";
import { useState } from "react";
import { api, json } from "@/lib/api";
import type { AssistantResponse } from "@/types";

export default function AssistantPage() {
  const [answer, setAnswer] = useState("");
  const [busy, setBusy] = useState(false);

  async function ask(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const question = String(new FormData(event.currentTarget).get("question"));
    setBusy(true);
    try {
      setAnswer((await api<AssistantResponse>("/api/assistant", json("POST", { question }))).answer);
    } catch (e) {
      setAnswer((e as Error).message);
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
    </div>
  );
}
