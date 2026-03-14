"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";

import { DEMO_USER_EMAIL, DEMO_USER_PASSWORD } from "@/lib/demo-user";

export function LoginForm() {
  const router = useRouter();
  const [email, setEmail] = useState(DEMO_USER_EMAIL);
  const [password, setPassword] = useState(DEMO_USER_PASSWORD);
  const [error, setError] = useState("");
  const [isPending, startTransition] = useTransition();

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");

    const response = await fetch("/api/auth/login", {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({ email, password })
    });

    if (!response.ok) {
      const payload = (await response.json().catch(() => null)) as { error?: string } | null;
      setError(payload?.error ?? "Login failed.");
      return;
    }

    startTransition(() => {
      router.push("/dashboard");
      router.refresh();
    });
  }

  return (
    <form onSubmit={handleSubmit} className="panel mx-auto max-w-xl p-8">
      <p className="eyebrow">Demo access</p>
      <h1 className="mt-3 font-display text-4xl text-ink">Teacher / Admin sign-in</h1>
      <p className="mt-4 text-sm leading-6 text-ink/70">
        Scholarly ships with a seeded demo teacher account for local evaluation. Real authentication
        can be swapped in later without changing the application workflows.
      </p>
      <div className="mt-8 space-y-4">
        <label className="block text-sm font-medium text-ink/80">
          Email
          <input className="input mt-2" value={email} onChange={(event) => setEmail(event.target.value)} />
        </label>
        <label className="block text-sm font-medium text-ink/80">
          Password
          <input
            className="input mt-2"
            type="password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
          />
        </label>
      </div>
      {error ? <p className="mt-4 text-sm text-red-600">{error}</p> : null}
      <div className="mt-8 flex flex-wrap gap-3">
        <button className="button-primary" disabled={isPending} type="submit">
          {isPending ? "Signing in..." : "Enter Scholarly"}
        </button>
        <button
          className="button-secondary"
          onClick={() => {
            setEmail(DEMO_USER_EMAIL);
            setPassword(DEMO_USER_PASSWORD);
          }}
          type="button"
        >
          Reset demo credentials
        </button>
      </div>
    </form>
  );
}
