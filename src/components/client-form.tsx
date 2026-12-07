"use client";

import { useActionState } from "react";

import { createClient, type ClientFormState } from "@/actions/clients";
import { SubmitButton } from "./submit-button";

const INITIAL: ClientFormState = {};

export function ClientForm() {
  const [state, formAction] = useActionState(createClient, INITIAL);

  return (
    <form action={formAction} className="space-y-3">
      {state.error ? (
        <p role="alert" className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-700">
          {state.error}
        </p>
      ) : null}

      {state.success ? (
        <p role="status" className="rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 text-sm text-emerald-700">
          {state.success}
        </p>
      ) : null}

      <div>
        <label htmlFor="name" className="mb-1 block text-xs font-medium text-ink-600">
          Name
        </label>
        <input
          id="name"
          name="name"
          required
          placeholder="Layla Mansour"
          className="w-full rounded-lg border border-ink-300 px-3 py-2 text-sm"
        />
        {state.fieldErrors?.name ? (
          <p className="mt-1 text-xs text-rose-600">{state.fieldErrors.name[0]}</p>
        ) : null}
      </div>

      <div>
        <label htmlFor="company" className="mb-1 block text-xs font-medium text-ink-600">
          Company
        </label>
        <input
          id="company"
          name="company"
          placeholder="Cedar & Co."
          className="w-full rounded-lg border border-ink-300 px-3 py-2 text-sm"
        />
      </div>

      <div>
        <label htmlFor="email" className="mb-1 block text-xs font-medium text-ink-600">
          Email
        </label>
        <input
          id="email"
          name="email"
          type="email"
          placeholder="layla@cedarandco.example"
          className="w-full rounded-lg border border-ink-300 px-3 py-2 text-sm"
        />
      </div>

      <div>
        <label htmlFor="phone" className="mb-1 block text-xs font-medium text-ink-600">
          Phone
        </label>
        <input
          id="phone"
          name="phone"
          placeholder="+20 100 000 0001"
          className="w-full rounded-lg border border-ink-300 px-3 py-2 text-sm"
        />
      </div>

      <SubmitButton className="w-full" pendingLabel="Adding…">
        Add client
      </SubmitButton>
    </form>
  );
}
