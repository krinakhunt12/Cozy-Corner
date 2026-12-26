"use client";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { api, json, RequestError } from "@/lib/api";
import { rupees } from "@/lib/format";
import { CATALOGUE_ONLY, type AssistantResponse, type ProductView } from "@/types";

type Turn = { role: "user" | "assistant"; content: string; products?: ProductView[]; basic?: boolean };

const STARTERS = ["A study corner under ₹20,000", "Which sofa suits a small living room?", "Gift ideas under ₹5,000"];

export default function AssistantPage() {
  const [turns, setTurns] = useState<Turn[]>([]);
  const [draft, setDraft] = useState("");
  const [error, setError] = useState<RequestError | null>(null);
  const [busy, setBusy] = useState(false);
  const end = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (turns.length) end.current?.scrollIntoView({ block: "nearest" });
  }, [turns, busy]);

  async function ask(question: string) {
    const content = question.trim();
    if (content.length < 3 || busy) return;
    const next: Turn[] = [...turns, { role: "user", content }];
    setTurns(next);
    setDraft("");
    setError(null);
    setBusy(true);
    try {
      const messages = next.slice(-12).map((t) => ({ role: t.role, content: t.content.slice(0, 2000) }));
      const reply = await api<AssistantResponse>("/api/assistant", json("POST", { messages }));
      setTurns([...next, { role: "assistant", content: reply.answer, products: reply.products, basic: reply.model === CATALOGUE_ONLY }]);
    } catch (e) {
      setTurns(turns);
      setDraft(content);
      setError(e as RequestError);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="mx-auto max-w-3xl">
      <div className="mb-6 text-center">
        <p className="eyebrow">Shop assistant</p>
        <h1 className="heading mt-2">What are you furnishing?</h1>
      </div>
      <div className="card flex min-h-[26rem] flex-col gap-4">
        <div aria-live="polite" className="flex-1 space-y-4">
          {turns.length === 0 && (
            <div className="flex flex-wrap justify-center gap-2 pt-16">
              {STARTERS.map((s) => <button key={s} className="chip cursor-pointer" onClick={() => ask(s)}>{s}</button>)}
            </div>
          )}
          {turns.map((turn, i) => (
            <div key={i} className={turn.role === "user" ? "flex justify-end" : ""}>
              <div className={`max-w-[90%] rounded-2xl px-4 py-3 text-sm leading-7 ${turn.role === "user" ? "bg-walnut text-white" : "bg-linen"}`}>
                <p className="whitespace-pre-wrap">{turn.content}</p>
                {turn.basic && <p className="text-xs text-walnut/55">A quick match from our catalogue, by type and budget.</p>}
                {turn.products && turn.products.length > 0 && (
                  <ul className="mt-3 grid gap-2 sm:grid-cols-2">
                    {turn.products.map((p) => (
                      <li key={p.id}>
                        <Link href={`/products/${p.slug}`} className="flex items-center gap-3 rounded-xl bg-white p-2">
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img src={p.imageUrl} alt="" className="h-14 w-18 rounded-lg object-cover" />
                          <span className="leading-5"><span className="block font-semibold">{p.name}</span>{rupees(p.price)}</span>
                        </Link>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </div>
          ))}
          {busy && <p className="text-sm text-walnut/60">Thinking…</p>}
          <div ref={end} />
        </div>
        {error && (
          <p role="alert" className="text-sm text-red-700">
            {error.status === 401 ? <><Link href="/account?next=/assistant" className="underline">Sign in</Link> to chat with our assistant.</> : error.message}
          </p>
        )}
        <form
          className="flex gap-2 border-t border-sand pt-4"
          onSubmit={(e) => {
            e.preventDefault();
            ask(draft);
          }}
        >
          <input className="field" value={draft} onChange={(e) => setDraft(e.target.value)} placeholder="Ask about a room, a budget or a piece" aria-label="Your question" minLength={3} maxLength={500} required />
          <button className="btn" disabled={busy}>Send</button>
        </form>
      </div>
    </div>
  );
}
