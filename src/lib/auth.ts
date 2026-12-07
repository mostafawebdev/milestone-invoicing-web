import "server-only";

import { redirect } from "next/navigation";

import { apiFetch } from "./api";
import { getToken } from "./session";
import type { AuthUser } from "./types";

/**
 * The data access layer for the signed-in user: every protected page and
 * action starts here, so authorization is checked in one place.
 */
export async function requireToken(): Promise<string> {
  const token = await getToken();

  if (!token) {
    redirect("/login");
  }

  return token;
}

export async function getCurrentUser(): Promise<AuthUser> {
  await requireToken();

  const { user } = await apiFetch<{ user: AuthUser }>("/api/me");

  return user;
}
