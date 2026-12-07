import Link from "next/link";
import { Suspense } from "react";

import { FilterBar } from "@/components/filter-bar";
import { StatusBadge } from "@/components/status-badge";
import { apiFetch } from "@/lib/api";
import { requireToken } from "@/lib/auth";
import type { Invoice, Paginated } from "@/lib/types";

export default function InvoicesPage(props: PageProps<"/invoices">) {
  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-ink-900">Invoices &amp; quotes</h1>
          <p className="mt-1 text-sm text-ink-600">Every document, newest first.</p>
        </div>
        <Link
          href="/invoices/new"
          className="rounded-lg bg-brand-600 px-4 py-2 text-sm font-medium text-white hover:bg-brand-700"
        >
          New document
        </Link>
      </div>

      <Suspense fallback={<ListSkeleton />}>
        <InvoiceList searchParams={props.searchParams} />
      </Suspense>
    </div>
  );
}

async function InvoiceList({
  searchParams,
}: Pick<PageProps<"/invoices">, "searchParams">) {
  await requireToken();

  const params = await searchParams;
  const type = firstValue(params.type);
  const status = firstValue(params.status);
  const search = firstValue(params.search);
  const page = Number(firstValue(params.page) ?? "1");

  const query = new URLSearchParams();

  if (type) query.set("type", type);
  if (status) query.set("status", status);
  if (search) query.set("search", search);
  if (Number.isInteger(page) && page > 1) query.set("page", String(page));

  const invoices = await apiFetch<Paginated<Invoice>>(`/api/invoices?${query.toString()}`);

  return (
    <div className="space-y-4">
      <FilterBar type={type} status={status} search={search} />

      <section className="overflow-hidden rounded-xl border border-ink-200 bg-white">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-ink-200 text-left text-xs uppercase tracking-wider text-ink-500">
              <th className="px-5 py-3 font-medium">Number</th>
              <th className="px-5 py-3 font-medium">Client</th>
              <th className="px-5 py-3 font-medium">Issued</th>
              <th className="px-5 py-3 font-medium">Due</th>
              <th className="px-5 py-3 font-medium">Status</th>
              <th className="px-5 py-3 text-right font-medium">Total</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-ink-100">
            {invoices.data.map((invoice) => (
              <tr key={invoice.id} className="hover:bg-ink-50">
                <td className="px-5 py-3">
                  <Link
                    href={`/invoices/${invoice.id}`}
                    className="font-medium text-brand-700 hover:underline"
                  >
                    {invoice.number}
                  </Link>
                  <span className="ml-2 text-xs text-ink-500">{invoice.type_label}</span>
                </td>
                <td className="px-5 py-3">
                  <p className="text-ink-900">{invoice.client?.company ?? invoice.client?.name}</p>
                  <p className="text-xs text-ink-500">{invoice.client?.name}</p>
                </td>
                <td className="px-5 py-3 text-ink-600">{invoice.issue_date}</td>
                <td className="px-5 py-3">
                  <span className={invoice.is_overdue ? "font-medium text-amber-700" : "text-ink-600"}>
                    {invoice.due_date ?? "—"}
                  </span>
                </td>
                <td className="px-5 py-3">
                  <StatusBadge status={invoice.status} label={invoice.status_label} />
                </td>
                <td className="px-5 py-3 text-right font-medium text-ink-900">
                  {invoice.total_formatted}
                </td>
              </tr>
            ))}
            {invoices.data.length === 0 ? (
              <tr>
                <td colSpan={6} className="px-5 py-10 text-center text-ink-500">
                  No documents match these filters.
                </td>
              </tr>
            ) : null}
          </tbody>
        </table>

        <div className="flex items-center justify-between border-t border-ink-200 px-5 py-3 text-sm text-ink-600">
          <span>
            {invoices.meta.total} {invoices.meta.total === 1 ? "document" : "documents"}
          </span>
          <Pagination
            current={invoices.meta.current_page}
            last={invoices.meta.last_page}
            type={type}
            status={status}
            search={search}
          />
        </div>
      </section>
    </div>
  );
}

function Pagination({
  current,
  last,
  type,
  status,
  search,
}: {
  current: number;
  last: number;
  type: string;
  status: string;
  search: string;
}) {
  if (last <= 1) {
    return null;
  }

  const href = (page: number) => {
    const query = new URLSearchParams();

    if (type) query.set("type", type);
    if (status) query.set("status", status);
    if (search) query.set("search", search);
    query.set("page", String(page));

    return `/invoices?${query.toString()}`;
  };

  return (
    <div className="flex items-center gap-2">
      {current > 1 ? (
        <Link href={href(current - 1)} prefetch={false} className="rounded-lg border border-ink-200 px-3 py-1.5 hover:bg-ink-50">
          Previous
        </Link>
      ) : null}
      <span>
        Page {current} of {last}
      </span>
      {current < last ? (
        <Link href={href(current + 1)} prefetch={false} className="rounded-lg border border-ink-200 px-3 py-1.5 hover:bg-ink-50">
          Next
        </Link>
      ) : null}
    </div>
  );
}

function firstValue(value: string | string[] | undefined): string {
  if (Array.isArray(value)) {
    return value[0] ?? "";
  }

  return value ?? "";
}

function ListSkeleton() {
  return (
    <div className="space-y-4">
      <div className="h-24 animate-pulse rounded-xl border border-ink-200 bg-white" />
      <div className="h-96 animate-pulse rounded-xl border border-ink-200 bg-white" />
    </div>
  );
}
