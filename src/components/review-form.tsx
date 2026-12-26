"use client";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { api, json } from "@/lib/api";
import { authClient } from "@/lib/auth/client";

/** Shown only to customers who have received the product; the server checks again. */
export function ReviewForm({ productId }: { productId: number }) {
  const router = useRouter();
  const { data } = authClient.useSession();
  const [allowed, setAllowed] = useState(false);
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const userId = data?.user?.id;

  useEffect(() => {
    if (!userId) return;
    api<{ canReview: boolean }>(`/api/reviews?productId=${productId}`)
      .then((r) => setAllowed(r.canReview))
      .catch(() => {});
  }, [userId, productId]);

  if (!userId || !allowed) return null;

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const values = new FormData(event.currentTarget);
    setBusy(true);
    setMessage("");
    try {
      await api("/api/reviews", json("POST", { productId, rating: Number(values.get("rating")), body: String(values.get("body")) }));
      setMessage("Thank you, your review is posted.");
      router.refresh();
    } catch (e) {
      setMessage((e as Error).message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <form onSubmit={submit} className="card space-y-3">
      <h3 className="text-lg">Write a review</h3>
      <label className="label">Rating
        <select className="field" name="rating" defaultValue="5">
          {[5, 4, 3, 2, 1].map((n) => <option key={n} value={n}>{n} out of 5</option>)}
        </select>
      </label>
      <label className="label">Your review<textarea className="field" name="body" rows={3} minLength={5} maxLength={1000} required /></label>
      <p role="status" className="text-sm">{message}</p>
      <button className="btn" disabled={busy}>Post review</button>
    </form>
  );
}
