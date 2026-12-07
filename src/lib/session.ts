import "server-only";

import { cookies } from "next/headers";

/**
 * The API token lives in an httpOnly cookie set by the server. Browser
 * JavaScript never sees it, and the Next.js server attaches it to API calls.
 */
export const SESSION_COOKIE = "milestone_token";

const MAX_AGE_SECONDS = 60 * 60 * 8;

export async function getToken(): Promise<string | undefined> {
  const store = await cookies();

  return store.get(SESSION_COOKIE)?.value;
}

export async function setToken(token: string): Promise<void> {
  const store = await cookies();

  store.set(SESSION_COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: MAX_AGE_SECONDS,
  });
}

export async function clearToken(): Promise<void> {
  const store = await cookies();

  store.delete(SESSION_COOKIE);
}
