"use client";

import { useActionState } from "react";

import { signIn, type LoginState } from "@/actions/auth";
import { SubmitButton } from "./submit-button";

const INITIAL: LoginState = {};

export function LoginForm({ demoEmail, demoPassword }: { demoEmail: string; demoPassword: string }) {
  const [state, formAction] = useActionState(signIn, INITIAL);

  return (
    <form action={formAction} className="space-y-4">
      {state.error ? (
        <p
          role="alert"
          className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-700"
        >
          {state.error}
        </p>
      ) : null}

      <div className="space-y-1.5">
        <label htmlFor="email" className="block text-sm font-medium text-ink-800">
          Email
        </label>
        <input
          id="email"
          name="email"
          type="email"
          autoComplete="email"
          defaultValue={demoEmail}
          required
          className="w-full rounded-lg border border-ink-300 px-3 py-2 text-sm text-ink-900 placeholder:text-ink-400"
          placeholder="you@studio.com"
        />
      </div>

      <div className="space-y-1.5">
        <label htmlFor="password" className="block text-sm font-medium text-ink-800">
          Password
        </label>
        <input
          id="password"
          name="password"
          type="password"
          autoComplete="current-password"
          defaultValue={demoPassword}
          required
          className="w-full rounded-lg border border-ink-300 px-3 py-2 text-sm text-ink-900"
          placeholder="password"
        />
      </div>

      <SubmitButton className="w-full" pendingLabel="Signing in…">
        Sign in
      </SubmitButton>
    </form>
  );
}
