"use client";
import Link from "next/link";
import { useState } from "react";
import { authClient } from "@/lib/auth/client";

/** Where to go after signing in: only a path on this site, never another address. */
function destination() {
  const next = new URLSearchParams(window.location.search).get("next");
  return next && /^\/[a-z0-9/-]*$/i.test(next) && !next.startsWith("//") ? next : "/";
}

export default function AccountPage() {
  const { data, isPending } = authClient.useSession();
  if (isPending) return <p>Loading…</p>;
  return data?.user ? <Profile name={data.user.name} email={data.user.email} /> : <SignIn />;
}

function SignIn() {
  const [signUp, setSignUp] = useState(false);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const email = String(form.get("email"));
    const password = String(form.get("password"));
    setBusy(true);
    setError("");
    const result = signUp
      ? await authClient.signUp.email({ email, password, name: String(form.get("name")) })
      : await authClient.signIn.email({ email, password });
    if (result.error) {
      setError(result.error.message ?? "Could not sign in");
      setBusy(false);
      return;
    }
    // Full page load on purpose: it drops the previous user's data and live connections.
    window.location.assign(destination());
  }

  return (
    <div className="card mx-auto max-w-sm">
      <h1 className="mb-4 text-2xl font-bold">{signUp ? "Create your account" : "Sign in"}</h1>
      <form onSubmit={submit} className="space-y-3">
        {signUp && <input className="field" name="name" placeholder="Your name" aria-label="Your name" autoComplete="name" required />}
        <input className="field" name="email" type="email" placeholder="Email" aria-label="Email" autoComplete="email" required />
        <input className="field" name="password" type="password" placeholder="Password (8+ characters)" aria-label="Password" autoComplete={signUp ? "new-password" : "current-password"} minLength={8} required />
        {error && <p role="alert" className="text-sm text-red-700">{error}</p>}
        <button className="btn w-full" disabled={busy}>{signUp ? "Sign up" : "Sign in"}</button>
      </form>
      <button className="mt-4 cursor-pointer text-sm underline" onClick={() => setSignUp(!signUp)}>
        {signUp ? "I already have an account" : "New here? Create an account"}
      </button>
    </div>
  );
}

function Profile({ name, email }: { name: string; email: string }) {
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);

  async function changePassword(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const values = new FormData(form);
    setBusy(true);
    setMessage("");
    const result = await authClient.changePassword({
      currentPassword: String(values.get("current")),
      newPassword: String(values.get("new")),
      revokeOtherSessions: true,
    });
    setBusy(false);
    if (result.error) return setMessage(result.error.message ?? "Could not change the password");
    form.reset();
    setMessage("Password changed.");
  }

  return (
    <div className="mx-auto max-w-sm space-y-4">
      <div className="card">
        <h1 className="text-2xl font-bold">{name}</h1>
        <p className="text-sm">{email}</p>
        <p className="mt-3 flex gap-4 text-sm font-semibold underline">
          <Link href="/orders">Your orders</Link>
          <Link href="/cart">Your cart</Link>
        </p>
      </div>
      <form onSubmit={changePassword} className="card space-y-3">
        <h2 className="text-lg font-semibold">Change password</h2>
        <input className="field" name="current" type="password" placeholder="Current password" aria-label="Current password" autoComplete="current-password" required />
        <input className="field" name="new" type="password" placeholder="New password (8+ characters)" aria-label="New password" autoComplete="new-password" minLength={8} required />
        <p role="status" className="text-sm">{message}</p>
        <button className="btn" disabled={busy}>Update password</button>
      </form>
    </div>
  );
}
