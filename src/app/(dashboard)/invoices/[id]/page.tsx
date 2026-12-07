import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";

import { changeStatus, convertQuote, deleteInvoice } from "@/actions/invoices";
import { ConfirmButton } from "@/components/confirm-button";
import { StatusBadge } from "@/components/status-badge";
import { ApiError, apiFetch } from "@/lib/api";
import { requireToken } from "@/lib/auth";
import { actionLabel, nextStatuses } from "@/lib/statuses";
import type { Invoice } from "@/lib/types";

export default function InvoicePage(props: PageProps<"/invoices/[id]">) {
  return (
    <Suspense fallback={<DetailSkeleton />}>
      <InvoiceDetail params={props.params} />
    </Suspense>
  );
}

async function InvoiceDetail({ params }: Pick<PageProps<"/invoices/[id]">, "params">) {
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

  const isQuote = invoice.type === "quote";
  const canConvert =
    isQuote &&
    invoice.converted_invoice_id === null &&
    (invoice.status === "accepted" || invoice.status === "sent");

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <div className="flex items-center gap-3">
            <h1 className="text-2xl font-semibold tracking-tight text-ink-900">{invoice.number}</h1>
            <StatusBadge status={invoice.status} label={invoice.status_label} />
          </div>
          <p className="mt-1 text-sm text-ink-600">
            {invoice.type_label} for {invoice.client?.company ?? invoice.client?.name}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <a
            href={`/api/pdf/${invoice.id}`}
            target="_blank"
            rel="noreferrer"
            className="rounded-lg border border-ink-200 bg-white px-4 py-2 text-sm text-ink-800 hover:bg-ink-50"
          >
            Open PDF
          </a>
          {invoice.is_editable ? (
            <Link
              href={`/invoices/${invoice.id}/edit`}
              className="rounded-lg border border-ink-200 bg-white px-4 py-2 text-sm text-ink-800 hover:bg-ink-50"
            >
              Edit
            </Link>
          ) : null}
          {canConvert ? (
            <form action={convertQuote.bind(null, invoice.id)}>
              <button
                type="submit"
                className="rounded-lg bg-brand-600 px-4 py-2 text-sm font-medium text-white hover:bg-brand-700"
              >
                Convert to invoice
              </button>
            </form>
          ) : null}
          <form action={deleteInvoice.bind(null, invoice.id)}>
            <ConfirmButton
              message={`Delete ${invoice.number}? This cannot be undone.`}
              className="rounded-lg border border-rose-200 bg-white px-4 py-2 text-sm text-rose-700 hover:bg-rose-50"
            >
              Delete
            </ConfirmButton>
          </form>
        </div>
      </div>

      {nextStatuses(invoice.type, invoice.status).length > 0 ? (
        <div className="flex flex-wrap items-center gap-2 rounded-xl border border-ink-200 bg-white px-5 py-4">
          <p className="mr-2 text-sm text-ink-600">Move this {invoice.type}:</p>
          {nextStatuses(invoice.type, invoice.status).map((status) => (
            <form key={status} action={changeStatus.bind(null, invoice.id, status)}>
              <button
                type="submit"
                className="rounded-lg border border-ink-200 px-3 py-1.5 text-sm text-ink-800 hover:border-brand-300 hover:bg-brand-50"
              >
                {actionLabel(status)}
              </button>
            </form>
          ))}
        </div>
      ) : null}

      {invoice.converted_invoice_id ? (
        <p className="rounded-xl border border-emerald-200 bg-emerald-50 px-5 py-3 text-sm text-emerald-800">
          This quote became invoice{" "}
          <Link href={`/invoices/${invoice.converted_invoice_id}`} className="font-medium underline">
            #{invoice.converted_invoice_id}
          </Link>
          .
        </p>
      ) : null}

      <div className="grid gap-4 lg:grid-cols-3">
        <section className="rounded-xl border border-ink-200 bg-white p-5">
          <h2 className="text-xs font-semibold uppercase tracking-wider text-ink-500">Client</h2>
          <p className="mt-2 font-medium text-ink-900">{invoice.client?.name}</p>
          {invoice.client?.company ? <p className="text-sm text-ink-600">{invoice.client.company}</p> : null}
          {invoice.client?.email ? <p className="mt-1 text-sm text-ink-600">{invoice.client.email}</p> : null}
          {invoice.client?.address ? (
            <p className="mt-1 whitespace-pre-line text-sm text-ink-600">{invoice.client.address}</p>
          ) : null}
        </section>

        <section className="rounded-xl border border-ink-200 bg-white p-5">
          <h2 className="text-xs font-semibold uppercase tracking-wider text-ink-500">Dates</h2>
          <dl className="mt-2 space-y-1 text-sm">
            <div className="flex justify-between">
              <dt className="text-ink-600">Issued</dt>
              <dd className="text-ink-900">{invoice.issue_date}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-ink-600">Due</dt>
              <dd className={invoice.is_overdue ? "font-medium text-amber-700" : "text-ink-900"}>
                {invoice.due_date ?? "—"}
              </dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-ink-600">Currency</dt>
              <dd className="text-ink-900">{invoice.currency}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-ink-600">Tax rate</dt>
              <dd className="text-ink-900">{invoice.tax_rate}%</dd>
            </div>
          </dl>
        </section>

        <section className="rounded-xl border border-ink-200 bg-white p-5">
          <h2 className="text-xs font-semibold uppercase tracking-wider text-ink-500">Totals</h2>
          <dl className="mt-2 space-y-1 text-sm">
            <div className="flex justify-between">
              <dt className="text-ink-600">Subtotal</dt>
              <dd className="text-ink-900">{invoice.subtotal_formatted}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-ink-600">Tax</dt>
              <dd className="text-ink-900">{invoice.tax_total_formatted}</dd>
            </div>
            <div className="mt-2 flex justify-between border-t border-ink-200 pt-2 text-base">
              <dt className="font-semibold text-ink-900">Total</dt>
              <dd className="font-semibold text-brand-700">{invoice.total_formatted}</dd>
            </div>
          </dl>
        </section>
      </div>

      <section className="overflow-hidden rounded-xl border border-ink-200 bg-white">
        <h2 className="border-b border-ink-200 px-5 py-3 text-xs font-semibold uppercase tracking-wider text-ink-500">
          Line items
        </h2>
        <table className="w-full text-sm">
          <thead>
            <tr className="text-left text-xs uppercase tracking-wider text-ink-500">
              <th className="px-5 py-2 font-medium">Description</th>
              <th className="px-5 py-2 text-right font-medium">Qty</th>
              <th className="px-5 py-2 text-right font-medium">Unit price</th>
              <th className="px-5 py-2 text-right font-medium">Amount</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-ink-100">
            {invoice.items?.map((item) => (
              <tr key={item.id}>
                <td className="px-5 py-3 text-ink-900">{item.description}</td>
                <td className="px-5 py-3 text-right text-ink-600">{item.quantity}</td>
                <td className="px-5 py-3 text-right text-ink-600">{item.unit_price_formatted}</td>
                <td className="px-5 py-3 text-right font-medium text-ink-900">
                  {item.line_total_formatted}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>

      {invoice.notes ? (
        <section className="rounded-xl border border-ink-200 bg-white p-5">
          <h2 className="text-xs font-semibold uppercase tracking-wider text-ink-500">Notes</h2>
          <p className="mt-2 whitespace-pre-line text-sm text-ink-700">{invoice.notes}</p>
        </section>
      ) : null}

      <Link href="/invoices" className="inline-block text-sm font-medium text-brand-600 hover:text-brand-700">
        ← Back to invoices
      </Link>
    </div>
  );
}

function DetailSkeleton() {
  return (
    <div className="space-y-4">
      <div className="h-16 animate-pulse rounded-xl border border-ink-200 bg-white" />
      <div className="grid gap-4 lg:grid-cols-3">
        {[0, 1, 2].map((key) => (
          <div key={key} className="h-40 animate-pulse rounded-xl border border-ink-200 bg-white" />
        ))}
      </div>
      <div className="h-64 animate-pulse rounded-xl border border-ink-200 bg-white" />
    </div>
  );
}
