"use client";
import { createRealtimeClient, type RealtimeClient, type SealedLiveQuery } from "@neon/realtime/client";
import { RealtimeProvider, useLiveQuery } from "@neon/realtime-react";
import { drizzleParsers } from "@neon/realtime-drizzle/client";
import { useEffect, useState } from "react";
import { api } from "@/lib/api";
import type { StockQueryResponse, StockRow } from "@/types";

const label = (stock: number) => (stock > 0 ? `${stock} in stock` : "Sold out");
const fetchSealed = (productId: number) => api<StockQueryResponse>(`/api/stock/${productId}`);

/** Stock that updates by itself when anyone buys this product (Neon Realtime). */
export function LiveStock({ productId, initialStock }: { productId: number; initialStock: number }) {
  const [live, setLive] = useState<{ client: RealtimeClient; query: SealedLiveQuery<StockRow> } | null>(null);

  useEffect(() => {
    let cancelled = false;
    fetchSealed(productId)
      .then(({ url, query }) => {
        if (!cancelled) setLive({ client: createRealtimeClient({ url, parsers: { ...drizzleParsers } }), query });
      })
      .catch(() => {}); // the server-rendered number stays on screen
    return () => {
      cancelled = true;
    };
  }, [productId]);

  if (!live) return <p className="my-4 text-sm">{label(initialStock)}</p>;
  return (
    <RealtimeProvider client={live.client}>
      <Stock productId={productId} query={live.query} initialStock={initialStock} />
    </RealtimeProvider>
  );
}

function Stock({ productId, query, initialStock }: { productId: number; query: SealedLiveQuery<StockRow>; initialStock: number }) {
  const { data, status } = useLiveQuery(query, { refreshQuery: async () => (await fetchSealed(productId)).query });
  return (
    <p className="my-4 flex items-center gap-2 text-sm">
      {label(data?.[0]?.stock ?? initialStock)}
      {data && status !== "error" && (
        <span className="rounded-full bg-green-100 px-2 py-0.5 text-xs text-green-800">live</span>
      )}
    </p>
  );
}
