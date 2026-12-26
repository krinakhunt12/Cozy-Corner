"use client";
import { useRouter } from "next/navigation";
import { useEffect, useState, useSyncExternalStore } from "react";
import { api, json } from "@/lib/api";
import { authClient } from "@/lib/auth/client";
import type { ProductView } from "@/types";

// One shared list, so every heart on a page costs a single request.
let saved: ReadonlySet<number> = new Set();
let loadedFor = "";
const listeners = new Set<() => void>();
const subscribe = (listener: () => void) => (listeners.add(listener), () => void listeners.delete(listener));
const publish = (next: ReadonlySet<number>) => {
  saved = next;
  listeners.forEach((listener) => listener());
};
const empty: ReadonlySet<number> = new Set();

export function WishlistButton({ productId, name, onChange }: { productId: number; name: string; onChange?: (saved: boolean) => void }) {
  const router = useRouter();
  const { data } = authClient.useSession();
  const userId = data?.user?.id ?? "";
  const ids = useSyncExternalStore(subscribe, () => saved, () => empty);
  const [busy, setBusy] = useState(false);
  const on = Boolean(userId) && ids.has(productId);

  useEffect(() => {
    if (!userId || loadedFor === userId) return;
    loadedFor = userId;
    api<ProductView[]>("/api/wishlist")
      .then((products) => publish(new Set(products.map((p) => p.id))))
      .catch(() => {
        loadedFor = "";
      });
  }, [userId]);

  async function toggle() {
    if (!userId) return router.push("/account?next=/wishlist");
    setBusy(true);
    try {
      await api("/api/wishlist", json("PUT", { productId, saved: !on }));
      const next = new Set(saved);
      if (on) next.delete(productId);
      else next.add(productId);
      publish(next);
      onChange?.(!on);
    } catch {
      // the heart stays as it was
    } finally {
      setBusy(false);
    }
  }

  return (
    <button
      type="button"
      onClick={toggle}
      disabled={busy}
      aria-pressed={on}
      aria-label={on ? `Remove ${name} from wishlist` : `Save ${name} to wishlist`}
      className="grid h-10 w-10 cursor-pointer place-items-center rounded-full bg-white/95 shadow-sm transition hover:scale-105"
    >
      <svg aria-hidden viewBox="0 0 24 24" className={`h-5 w-5 ${on ? "fill-oak stroke-oak" : "fill-none stroke-walnut"}`} strokeWidth="1.6">
        <path d="M12 20s-7.5-4.6-7.5-10.2A4.3 4.3 0 0 1 12 7a4.3 4.3 0 0 1 7.5 2.8C19.5 15.4 12 20 12 20Z" />
      </svg>
    </button>
  );
}
