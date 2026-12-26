"use client";
import { useState } from "react";
import { api, json } from "@/lib/api";

export default function ContactPage() {
  const [sent, setSent] = useState(false);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = Object.fromEntries(new FormData(event.currentTarget));
    setBusy(true);
    setError("");
    try {
      await api("/api/enquiries", json("POST", data));
      setSent(true);
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="grid gap-10 lg:grid-cols-2">
      <div className="rounded-3xl bg-walnut p-8 text-linen sm:p-12">
        <p className="text-xs font-bold uppercase tracking-[0.2em] text-brass">Contact</p>
        <h1 className="mt-3 text-4xl">Tell us about your corner</h1>
        <p className="mt-5 leading-8 text-linen/75">A question about a piece, an order or a delivery: send us a note and we will reply by email.</p>
      </div>
      {sent ? (
        <p role="status" className="card self-start text-lg">Thank you. Your message has reached us.</p>
      ) : (
        <form onSubmit={submit} className="card space-y-4">
          <label className="label">Name<input className="field" name="name" autoComplete="name" minLength={2} maxLength={100} required /></label>
          <label className="label">Email<input className="field" name="email" type="email" autoComplete="email" maxLength={200} required /></label>
          <label className="label">Message<textarea className="field" name="message" rows={6} minLength={10} maxLength={2000} required /></label>
          {error && <p role="alert" className="text-sm text-red-700">{error}</p>}
          <button className="btn" disabled={busy}>{busy ? "Sending…" : "Send message"}</button>
        </form>
      )}
    </div>
  );
}
