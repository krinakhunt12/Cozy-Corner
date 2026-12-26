"use client";
import Link from "next/link";
import { authClient } from "@/lib/auth/client";

export function UserNav() {
  const { data, isPending } = authClient.useSession();
  if (isPending) return <span className="w-14" />;
  if (!data?.user) return <Link href="/account" className="btn">Sign in</Link>;
  return (
    <span className="flex items-center gap-3">
      {/* Only hides the link; every admin page and route checks the role on the server. */}
      {(data.user as { role?: string | null }).role === "admin" && <Link href="/admin">Admin</Link>}
      <Link href="/account" className="text-oak">{data.user.name}</Link>
      <button
        className="cursor-pointer underline"
        onClick={async () => {
          await authClient.signOut();
          // Full page load on purpose: it drops the previous user's data and live connections.
          // eslint-disable-next-line @next/next/no-location-assign-relative-destination
          window.location.assign("/");
        }}
      >
        Sign out
      </button>
    </span>
  );
}
