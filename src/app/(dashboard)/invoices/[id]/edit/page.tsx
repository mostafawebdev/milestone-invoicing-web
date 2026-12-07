import { notFound } from "next/navigation";
import { Suspense } from "react";

import { updateInvoice } from "@/actions/invoices";
import { InvoiceForm } from "@/components/invoice-form";
import { ApiError, apiFetch } from "@/lib/api";
import { requireToken } from "@/lib/auth";
import type { Client, Invoice, Paginated } from "@/lib/types";

export default function EditInvoicePage(props: PageProps<"/invoices/[id]/edit">) {
  return (
    <Suspense fallback={<div className="h-96 animate-pulse rounded-xl border border-ink-200 bg-white" />}>
      <EditInvoiceForm params={props.params} />
    </Suspense>
  );
}

async function EditInvoiceForm({ params }: Pick<PageProps<"/invoices/[id]/edit">, "params">) {
  await requireToken();

  const { id } = await params;

  let invoice: Invoice;

  try {
    const response = await apiFetch<{ data: Invoice }>(`/api/invoices/${id}`);
    invoice = response.data;
  } catch (error) {
    if (error instanceof ApiError && error.status === 404) {
      notFound();
    }

    throw error;
  }

  const clients = await apiFetch<Paginated<Client>>("/api/clients?per_page=100");

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-ink-900">
          Edit {invoice.number}
        </h1>
        <p className="mt-1 text-sm text-ink-600">
          Totals are recalculated by the API as soon as you save.
        </p>
      </div>

      {invoice.is_editable ? (
        <InvoiceForm
          action={updateInvoice.bind(null, invoice.id)}
          clients={clients.data}
          invoice={invoice}
        />
      ) : (
        <p className="rounded-xl border border-ink-200 bg-white px-5 py-4 text-sm text-ink-700">
          This {invoice.type} is {invoice.status_label.toLowerCase()} and can no longer be edited.
        </p>
      )}
    </div>
  );
}
