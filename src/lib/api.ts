import "server-only";

import { redirect } from "next/navigation";

import { getToken } from "./session";
import type { ValidationErrorBody } from "./types";

export const API_URL = process.env.API_URL ?? "http://127.0.0.1:8000";

/**
 * An error from the API, carrying the field errors when Laravel rejected the
 * payload, so a form can show them next to the right input.
 */
export class ApiError extends Error {
  constructor(
    readonly status: number,
    message: string,
    readonly fieldErrors: Record<string, string[]> = {},
  ) {
    super(message);
    this.name = "ApiError";
  }
}

/**
 * Calls the Laravel API with the token from the cookie. Every read in this app
 * goes through here, so there is one place that knows how to authenticate and
 * one place that knows how to turn an error response into an ApiError.
 */
export async function apiRequest(
  path: string,
  init: RequestInit = {},
  { redirectOnUnauthorized = true }: { redirectOnUnauthorized?: boolean } = {},
): Promise<Response> {
  const token = await getToken();
  const headers = new Headers(init.headers);

  headers.set("Accept", "application/json");

  if (init.body) {
    headers.set("Content-Type", "application/json");
  }

  if (token) {
    headers.set("Authorization", `Bearer ${token}`);
  }

  const response = await fetch(`${API_URL}${path}`, { ...init, headers });

  if (response.status === 401 && redirectOnUnauthorized) {
    // The token was revoked or expired: send the person back to the sign-in page.
    redirect("/login");
  }

  if (!response.ok) {
    let message = `The API answered with ${response.status}.`;
    let fieldErrors: Record<string, string[]> = {};

    try {
      const body = (await response.json()) as Partial<ValidationErrorBody>;

      message = body.message ?? message;
      fieldErrors = body.errors ?? {};
    } catch {
      // A non-JSON error body: keep the status message.
    }

    throw new ApiError(response.status, message, fieldErrors);
  }

  return response;
}

export async function apiFetch<T>(path: string, init: RequestInit = {}): Promise<T> {
  const response = await apiRequest(path, init);

  if (response.status === 204) {
    return undefined as T;
  }

  return (await response.json()) as T;
}

/** Turns an unknown thrown value into a message worth showing a person. */
export function describeError(error: unknown): string {
  if (error instanceof ApiError) {
    return error.message;
  }

  if (error instanceof TypeError) {
    return `Could not reach the API at ${API_URL}. Start it with "php artisan serve" and try again.`;
  }

  return "Something went wrong. Please try again.";
}
