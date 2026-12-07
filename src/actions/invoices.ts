"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

import { ApiError, apiFetch, describeError } from "@/lib/api";
import { requireToken } from "@/lib/auth";
import { readInvoiceForm } from "@/lib/invoice-form";
import type { Invoice } from "@/lib/types";

export interface InvoiceFormState {
  error?: string;
  fieldErrors?: Record<string, string[]>;
}

export async function createInvoice(
  _previous: InvoiceFormState,
  formData: FormData,
): Promise<InvoiceFormState> {
  await requireToken();

  const { payload, fieldErrors } = readInvoiceForm(formData, true);

  if (!payload) {
    return { fieldErrors };
  }

  let created: Invoice;

  try {
    const response = await apiFetch<{ data: Invoice }>("/api/invoices", {
      method: "POST",
      body: JSON.stringify(payload),
    });

    created = response.data;
  } catch (error) {
    if (error instanceof ApiError) {
      return { error: error.message, fieldErrors: error.fieldErrors };
    }

    return { error: describeError(error) };
  }

  revalidatePath("/invoices");
  revalidatePath("/");
  redirect(`/invoices/${created.id}`);
}

export async function updateInvoice(
  id: number,
  _previous: InvoiceFormState,
  formData: FormData,
): Promise<InvoiceFormState> {
  await requireToken();

  const { payload, fieldErrors } = readInvoiceForm(formData, false);

  if (!payload) {
    return { fieldErrors };
  }

  const { type: _type, ...body } = payload;

  try {
    await apiFetch<{ data: Invoice }>(`/api/invoices/${id}`, {
      method: "PATCH",
      body: JSON.stringify(body),
    });
  } catch (error) {
    if (error instanceof ApiError) {
      return { error: error.message, fieldErrors: error.fieldErrors };
    }

    return { error: describeError(error) };
  }

  revalidatePath(`/invoices/${id}`);
  revalidatePath("/invoices");
  redirect(`/invoices/${id}`);
}

export async function changeStatus(id: number, status: string): Promise<void> {
  await requireToken();

  await apiFetch(`/api/invoices/${id}/status`, {
    method: "POST",
    body: JSON.stringify({ status }),
  });

  revalidatePath(`/invoices/${id}`);
  revalidatePath("/invoices");
  revalidatePath("/");
}

export async function convertQuote(id: number): Promise<void> {
  await requireToken();

  const { data } = await apiFetch<{ data: Invoice }>(`/api/invoices/${id}/convert`, {
    method: "POST",
  });

  revalidatePath("/invoices");
  revalidatePath("/");
  redirect(`/invoices/${data.id}`);
}

export async function deleteInvoice(id: number): Promise<void> {
  await requireToken();

  await apiFetch(`/api/invoices/${id}`, { method: "DELETE" });

  revalidatePath("/invoices");
  revalidatePath("/");
  redirect("/invoices");
}
