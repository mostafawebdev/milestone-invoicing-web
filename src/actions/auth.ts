"use server";

import { redirect } from "next/navigation";

import { ApiError, apiFetch, describeError } from "@/lib/api";
import { clearToken, setToken } from "@/lib/session";

export interface LoginState {
  error?: string;
}

export async function signIn(_previous: LoginState, formData: FormData): Promise<LoginState> {
  const email = String(formData.get("email") ?? "").trim();
  const password = String(formData.get("password") ?? "");

  if (email === "" || password === "") {
    return { error: "Enter your email and password." };
  }

  try {
    const { token } = await apiFetch<{ token: string }>("/api/login", {
      method: "POST",
      body: JSON.stringify({ email, password }),
    });

    await setToken(token);
  } catch (error) {
    if (error instanceof ApiError) {
      return {
        error:
          error.status === 422
            ? "That email and password do not match our records."
            : describeError(error),
      };
    }

    return { error: describeError(error) };
  }

  redirect("/");
}

export async function signOut(): Promise<void> {
  try {
    await apiFetch("/api/logout", { method: "POST" });
  } catch {
    // The token may already be gone; clearing the cookie is what matters.
  }

  await clearToken();

  redirect("/login");
}
