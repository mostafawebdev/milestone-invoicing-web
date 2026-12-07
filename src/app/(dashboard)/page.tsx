import Link from "next/link";
import { Suspense } from "react";

import { StatCard } from "@/components/stat-card";
import { StatusBadge } from "@/components/status-badge";
import { apiFetch } from "@/lib/api";
import { requireToken } from "@/lib/auth";
import { formatAmount } from "@/lib/money";
import type { Summary } from "@/lib/types";

export default function DashboardPage() {
  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-ink-900">Dashboard</h1>
          <p className="mt-1 text-sm text-ink-600">
            Where the money stands, and what needs a nudge.
          </p>
        </div>
        <Link
          href="/invoices/new"
          className="rounded-lg bg-brand-600 px-4 py-2 text-sm font-medium text-white hover:bg-brand-700"
        >
          New invoice or quote
        </Link>
      </div>

      <Suspense fallback={<SummarySkeleton />}>
        <SummarySection />
      </Suspense>
    </div>
  );
}

async function SummarySection() {
  await requireToken();

  const summary = await apiFetch<Summary>("/api/summary");
  const money = summary.money[0];

  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Outstanding"
          value={money ? formatAmount(money.outstanding) : "—"}
          unit={money?.currency}
          hint={`${summary.counts.invoices_sent} sent ${summary.counts.invoices_sent === 1 ? "invoice" : "invoices"}`}
        />
        <StatCard
          label="Overdue"
          value={money ? formatAmount(money.overdue) : "—"}
          unit={money?.currency}
          hint="Past the due date and still unpaid"
          tone={money && money.overdue > 0 ? "warning" : "default"}
        />
        <StatCard
          label="Paid this month"
          value={money ? formatAmount(money.paid_this_month) : "—"}
          unit={money?.currency}
          hint={`${summary.counts.invoices_paid} paid in total`}
          tone="good"
        />
        <StatCard
          label="Open work"
          value={`${summary.counts.drafts} drafts`}
          hint={`${summary.counts.quotes_awaiting_reply} quotes waiting on a reply`}
        />
      </div>

      <section className="overflow-hidden rounded-xl border border-ink-200 bg-white">
        <div className="flex items-center justify-between border-b border-ink-200 px-5 py-3">
          <h2 className="text-sm font-semibold uppercase tracking-wider text-ink-500">
            Recent documents
          </h2>
          <Link href="/invoices" className="text-sm font-medium text-brand-600 hover:text-brand-700">
            View all
          </Link>
        </div>

        <table className="w-full text-sm">
          <thead>
            <tr className="text-left text-xs uppercase tracking-wider text-ink-500">
              <th className="px-5 py-2 font-medium">Number</th>
              <th className="px-5 py-2 font-medium">Client</th>
              <th className="px-5 py-2 font-medium">Issued</th>
              <th className="px-5 py-2 font-medium">Status</th>
              <th className="px-5 py-2 text-right font-medium">Total</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-ink-100">
            {summary.recent.map((invoice) => (
              <tr key={invoice.id} className="hover:bg-ink-50">
                <td className="px-5 py-3">
                  <Link
                    href={`/invoices/${invoice.id}`}
                    className="font-medium text-brand-700 hover:underline"
                  >
                    {invoice.number}
                  </Link>
                </td>
                <td className="px-5 py-3 text-ink-700">{invoice.client?.company ?? "—"}</td>
                <td className="px-5 py-3 text-ink-600">{invoice.issue_date}</td>
                <td className="px-5 py-3">
                  <StatusBadge status={invoice.status} label={invoice.status_label} />
                </td>
                <td className="px-5 py-3 text-right font-medium text-ink-900">
                  {invoice.total_formatted}
                </td>
              </tr>
            ))}
            {summary.recent.length === 0 ? (
              <tr>
                <td colSpan={5} className="px-5 py-8 text-center text-ink-500">
                  Nothing yet. Create your first invoice or quote.
                </td>
              </tr>
            ) : null}
          </tbody>
        </table>
      </section>
    </div>
  );
}

function SummarySkeleton() {
  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {[0, 1, 2, 3].map((key) => (
          <div key={key} className="h-28 animate-pulse rounded-xl border border-ink-200 bg-white" />
        ))}
      </div>
      <div className="h-64 animate-pulse rounded-xl border border-ink-200 bg-white" />
    </div>
  );
}
