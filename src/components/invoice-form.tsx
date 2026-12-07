"use client";

import { useActionState, useState } from "react";

import type { InvoiceFormState } from "@/actions/invoices";
import { formatMinor, lineTotalMinor, toDecimalString, toMinorUnits } from "@/lib/money";
import type { Client, DocumentType, Invoice } from "@/lib/types";
import { SubmitButton } from "./submit-button";

const CURRENCIES = ["EGP", "USD", "EUR", "GBP", "SAR", "AED"];

const INITIAL_STATE: InvoiceFormState = {};

interface Row {
  key: string;
  description: string;
  quantity: string;
  unit_price: string;
}

interface InvoiceFormProps {
  action: (state: InvoiceFormState, formData: FormData) => Promise<InvoiceFormState>;
  clients: Client[];
  invoice?: Invoice;
  type?: DocumentType;
}

function newRow(): Row {
  return {
    key: crypto.randomUUID(),
    description: "",
    quantity: "1",
    unit_price: "",
  };
}

function rowsFrom(invoice?: Invoice): Row[] {
  if (!invoice?.items?.length) {
    return [newRow()];
  }

  return invoice.items.map((item) => ({
    key: `item-${item.id}`,
    description: item.description,
    quantity: String(item.quantity),
    unit_price: toDecimalString(item.unit_price),
  }));
}

export function InvoiceForm({ action, clients, invoice, type = "invoice" }: InvoiceFormProps) {
  const [state, formAction] = useActionState(action, INITIAL_STATE);
  const [rows, setRows] = useState<Row[]>(() => rowsFrom(invoice));
  const [currency, setCurrency] = useState(invoice?.currency ?? "EGP");
  const [taxRate, setTaxRate] = useState(String(invoice?.tax_rate ?? 14));

  const fieldErrors = state.fieldErrors ?? {};
  const tax = Number(taxRate) > 0 ? Number(taxRate) : 0;

  const subtotal = rows.reduce((sum, row) => {
    const unitPrice = toMinorUnits(row.unit_price) ?? 0;
    const quantity = Number(row.quantity) > 0 ? Number(row.quantity) : 0;

    return sum + lineTotalMinor(quantity, unitPrice);
  }, 0);
  const taxTotal = Math.round(subtotal * (tax / 100));

  const itemsForSubmit = rows.map((row) => ({
    description: row.description,
    quantity: row.quantity,
    unit_price: row.unit_price,
  }));

  function updateRow(key: string, patch: Partial<Row>) {
    setRows((current) => current.map((row) => (row.key === key ? { ...row, ...patch } : row)));
  }

  return (
    <form action={formAction} className="space-y-6">
      {state.error ? (
        <p
          role="alert"
          className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-700"
        >
          {state.error}
        </p>
      ) : null}

      <input type="hidden" name="items" value={JSON.stringify(itemsForSubmit)} />

      <section className="rounded-xl border border-ink-200 bg-white p-5">
        <h2 className="mb-4 text-sm font-semibold uppercase tracking-wider text-ink-500">
          Document
        </h2>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {invoice ? null : (
            <Field label="Type" htmlFor="type" error={fieldErrors.type}>
              <select
                id="type"
                name="type"
                defaultValue={type}
                className="w-full rounded-lg border border-ink-300 bg-white px-3 py-2 text-sm"
              >
                <option value="invoice">Invoice</option>
                <option value="quote">Quote</option>
              </select>
            </Field>
          )}

          <Field label="Client" htmlFor="client_id" error={fieldErrors.client_id}>
            <select
              id="client_id"
              name="client_id"
              defaultValue={invoice?.client?.id ?? ""}
              required
              className="w-full rounded-lg border border-ink-300 bg-white px-3 py-2 text-sm"
            >
              <option value="">Choose a client…</option>
              {clients.map((client) => (
                <option key={client.id} value={client.id}>
                  {client.company ? `${client.name} — ${client.company}` : client.name}
                </option>
              ))}
            </select>
          </Field>

          <Field label="Currency" htmlFor="currency" error={fieldErrors.currency}>
            <select
              id="currency"
              name="currency"
              value={currency}
              onChange={(event) => setCurrency(event.target.value)}
              className="w-full rounded-lg border border-ink-300 bg-white px-3 py-2 text-sm"
            >
              {CURRENCIES.map((code) => (
                <option key={code} value={code}>
                  {code}
                </option>
              ))}
            </select>
          </Field>

          <Field label="Tax rate (%)" htmlFor="tax_rate" error={fieldErrors.tax_rate}>
            <input
              id="tax_rate"
              name="tax_rate"
              type="number"
              min={0}
              max={100}
              step={1}
              value={taxRate}
              onChange={(event) => setTaxRate(event.target.value)}
              className="w-full rounded-lg border border-ink-300 px-3 py-2 text-sm"
            />
          </Field>

          <Field label="Issue date" htmlFor="issue_date" error={fieldErrors.issue_date}>
            <input
              id="issue_date"
              name="issue_date"
              type="date"
              defaultValue={invoice?.issue_date ?? new Date().toISOString().slice(0, 10)}
              required
              className="w-full rounded-lg border border-ink-300 px-3 py-2 text-sm"
            />
          </Field>

          <Field label="Due date" htmlFor="due_date" error={fieldErrors.due_date}>
            <input
              id="due_date"
              name="due_date"
              type="date"
              defaultValue={invoice?.due_date ?? ""}
              className="w-full rounded-lg border border-ink-300 px-3 py-2 text-sm"
            />
          </Field>
        </div>
      </section>

      <section className="rounded-xl border border-ink-200 bg-white">
        <div className="flex items-center justify-between border-b border-ink-200 px-5 py-3">
          <h2 className="text-sm font-semibold uppercase tracking-wider text-ink-500">
            Line items
          </h2>
          <button
            type="button"
            onClick={() => setRows((current) => [...current, newRow()])}
            className="rounded-lg border border-ink-200 px-3 py-1.5 text-sm text-ink-700 hover:border-ink-300 hover:bg-ink-50"
          >
            Add line
          </button>
        </div>

        {fieldErrors.items ? (
          <p className="border-b border-rose-100 bg-rose-50 px-5 py-2 text-sm text-rose-700">
            {fieldErrors.items[0]}
          </p>
        ) : null}

        <div className="divide-y divide-ink-100">
          {rows.map((row, index) => {
            const rowErrors = {
              description: fieldErrors[`items.${index}.description`],
              quantity: fieldErrors[`items.${index}.quantity`],
              unit_price: fieldErrors[`items.${index}.unit_price`],
            };

            return (
              <div key={row.key} className="grid gap-3 px-5 py-4 sm:grid-cols-12">
                <div className="sm:col-span-6">
                  <label className="mb-1 block text-xs font-medium text-ink-600">
                    Description
                  </label>
                  <input
                    value={row.description}
                    onChange={(event) => updateRow(row.key, { description: event.target.value })}
                    placeholder="Website redesign: discovery and wireframes"
                    className="w-full rounded-lg border border-ink-300 px-3 py-2 text-sm"
                  />
                  {rowErrors.description ? (
                    <p className="mt-1 text-xs text-rose-600">{rowErrors.description[0]}</p>
                  ) : null}
                </div>

                <div className="sm:col-span-2">
                  <label className="mb-1 block text-xs font-medium text-ink-600">Quantity</label>
                  <input
                    value={row.quantity}
                    onChange={(event) => updateRow(row.key, { quantity: event.target.value })}
                    inputMode="decimal"
                    className="w-full rounded-lg border border-ink-300 px-3 py-2 text-sm"
                  />
                  {rowErrors.quantity ? (
                    <p className="mt-1 text-xs text-rose-600">{rowErrors.quantity[0]}</p>
                  ) : null}
                </div>

                <div className="sm:col-span-2">
                  <label className="mb-1 block text-xs font-medium text-ink-600">
                    Unit price
                  </label>
                  <input
                    value={row.unit_price}
                    onChange={(event) => updateRow(row.key, { unit_price: event.target.value })}
                    placeholder="450.00"
                    inputMode="decimal"
                    className="w-full rounded-lg border border-ink-300 px-3 py-2 text-sm"
                  />
                  {rowErrors.unit_price ? (
                    <p className="mt-1 text-xs text-rose-600">{rowErrors.unit_price[0]}</p>
                  ) : null}
                </div>

                <div className="flex items-end justify-between gap-2 sm:col-span-2">
                  <div>
                    <p className="mb-1 text-xs font-medium text-ink-600">Line total</p>
                    <p className="py-2 text-sm font-medium text-ink-900">
                      {formatMinor(
                        lineTotalMinor(Number(row.quantity) || 0, toMinorUnits(row.unit_price) ?? 0),
                        currency,
                      )}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      setRows((current) =>
                        current.length === 1
                          ? current
                          : current.filter((candidate) => candidate.key !== row.key),
                      )
                    }
                    disabled={rows.length === 1}
                    aria-label="Remove line"
                    className="mb-1 rounded-lg px-2 py-2 text-sm text-ink-500 hover:bg-rose-50 hover:text-rose-700 disabled:opacity-40"
                  >
                    ✕
                  </button>
                </div>
              </div>
            );
          })}
        </div>

        <div className="flex flex-col items-end gap-1 border-t border-ink-200 px-5 py-4 text-sm">
          <div className="flex w-full max-w-xs justify-between">
            <span className="text-ink-600">Subtotal</span>
            <span className="font-medium text-ink-900">{formatMinor(subtotal, currency)}</span>
          </div>
          <div className="flex w-full max-w-xs justify-between">
            <span className="text-ink-600">Tax ({tax}%)</span>
            <span className="font-medium text-ink-900">{formatMinor(taxTotal, currency)}</span>
          </div>
          <div className="flex w-full max-w-xs justify-between border-t border-ink-200 pt-2">
            <span className="font-semibold text-ink-900">Total</span>
            <span className="font-semibold text-brand-700">
              {formatMinor(subtotal + taxTotal, currency)}
            </span>
          </div>
        </div>
      </section>

      <section className="rounded-xl border border-ink-200 bg-white p-5">
        <label htmlFor="notes" className="mb-1.5 block text-sm font-medium text-ink-800">
          Notes
        </label>
        <textarea
          id="notes"
          name="notes"
          rows={3}
          defaultValue={invoice?.notes ?? ""}
          placeholder="Payment by bank transfer. Quote the document number with the transfer."
          className="w-full rounded-lg border border-ink-300 px-3 py-2 text-sm"
        />
      </section>

      <div className="flex items-center gap-3">
        <SubmitButton pendingLabel="Saving…">
          {invoice ? "Save changes" : "Create document"}
        </SubmitButton>
        <p className="text-xs text-ink-500">
          The API calculates the totals and assigns the document number.
        </p>
      </div>
    </form>
  );
}

function Field({
  label,
  htmlFor,
  error,
  children,
}: {
  label: string;
  htmlFor: string;
  error?: string[];
  children: React.ReactNode;
}) {
  return (
    <div>
      <label htmlFor={htmlFor} className="mb-1.5 block text-sm font-medium text-ink-800">
        {label}
      </label>
      {children}
      {error ? <p className="mt-1 text-xs text-rose-600">{error[0]}</p> : null}
    </div>
  );
}
