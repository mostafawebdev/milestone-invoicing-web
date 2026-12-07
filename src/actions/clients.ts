"use server";

import { revalidatePath } from "next/cache";

import { ApiError, apiFetch, describeError } from "@/lib/api";
import { requireToken } from "@/lib/auth";

export interface ClientFormState {
  error?: string;
  success?: string;
  fieldErrors?: Record<string, string[]>;
}

export async function createClient(
  _previous: ClientFormState,
  formData: FormData,
): Promise<ClientFormState> {
  await requireToken();

  const name = String(formData.get("name") ?? "").trim();

  if (name === "") {
    return { fieldErrors: { name: ["A client needs a name."] } };
  }

  const body = {
    name,
    company: emptyToNull(formData.get("company")),
    email: emptyToNull(formData.get("email")),
    phone: emptyToNull(formData.get("phone")),
  };

  try {
    await apiFetch("/api/clients", { method: "POST", body: JSON.stringify(body) });
  } catch (error) {
    if (error instanceof ApiError) {
      return { error: error.message, fieldErrors: error.fieldErrors };
    }

    return { error: describeError(error) };
  }

  revalidatePath("/clients");

  return { success: `${name} added.` };
}

function emptyToNull(value: FormDataEntryValue | null): string | null {
  const text = String(value ?? "").trim();

  return text === "" ? null : text;
}
