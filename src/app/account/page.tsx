"use client";
import { useState } from "react";
import { authClient } from "@/lib/auth/client";

export default function AccountPage() {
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
    // eslint-disable-next-line @next/next/no-location-assign-relative-destination
    window.location.assign("/");
  }

  return (
    <div className="card mx-auto max-w-sm">
      <h1 className="mb-4 text-2xl font-bold">{signUp ? "Create your account" : "Sign in"}</h1>
      <form onSubmit={submit} className="space-y-3">
        {signUp && <input className="field" name="name" placeholder="Your name" required />}
        <input className="field" name="email" type="email" placeholder="Email" required />
        <input className="field" name="password" type="password" placeholder="Password (8+ characters)" minLength={8} required />
        {error && <p role="alert" className="text-sm text-red-700">{error}</p>}
        <button className="btn w-full" disabled={busy}>{signUp ? "Sign up" : "Sign in"}</button>
      </form>
      <button className="mt-4 cursor-pointer text-sm underline" onClick={() => setSignUp(!signUp)}>
        {signUp ? "I already have an account" : "New here? Create an account"}
      </button>
    </div>
  );
}
