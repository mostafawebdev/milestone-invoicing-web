import { Suspense } from "react";

import { createInvoice } from "@/actions/invoices";
import { InvoiceForm } from "@/components/invoice-form";
import { apiFetch } from "@/lib/api";
import { requireToken } from "@/lib/auth";
import type { Client, Paginated } from "@/lib/types";

export default function NewInvoicePage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-ink-900">New document</h1>
        <p className="mt-1 text-sm text-ink-600">
          The API assigns the number and calculates every total.
        </p>
      </div>

      <Suspense fallback={<div className="h-96 animate-pulse rounded-xl border border-ink-200 bg-white" />}>
        <NewInvoiceForm />
      </Suspense>
    </div>
  );
}

async function NewInvoiceForm() {
  await requireToken();

  const clients = await apiFetch<Paginated<Client>>("/api/clients?per_page=100");

  if (clients.data.length === 0) {
    return (
      <p className="rounded-xl border border-amber-200 bg-amber-50 px-5 py-4 text-sm text-amber-800">
        Add a client first, then come back to create an invoice or quote.
      </p>
    );
  }

  return <InvoiceForm action={createInvoice} clients={clients.data} />;
}
