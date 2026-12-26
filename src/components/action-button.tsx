"use client";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { api, json } from "@/lib/api";

/** A button that calls the API, after an optional confirmation, and refreshes the page. */
export function ActionButton({ url, method, data, confirm, className, children }: {
  url: string;
  method: "PATCH" | "DELETE";
  data?: unknown;
  confirm?: string;
  className?: string;
  children: React.ReactNode;
}) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [refreshing, startTransition] = useTransition();
  const [error, setError] = useState("");

  async function run() {
    if (confirm && !window.confirm(confirm)) return;
    setBusy(true);
    setError("");
    try {
      await api(url, data ? json(method, data) : { method });
      startTransition(() => router.refresh());
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <span className="inline-flex flex-col items-start gap-1">
      <button type="button" className={className ?? "btn"} disabled={busy || refreshing} onClick={run}>{children}</button>
      {error && <span role="alert" className="text-xs text-red-700">{error}</span>}
    </span>
  );
}
