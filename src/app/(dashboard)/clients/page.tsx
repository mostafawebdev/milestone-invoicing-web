import { Suspense } from "react";

import { ClientForm } from "@/components/client-form";
import { apiFetch } from "@/lib/api";
import { requireToken } from "@/lib/auth";
import type { Client, Paginated } from "@/lib/types";

export default function ClientsPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-ink-900">Clients</h1>
        <p className="mt-1 text-sm text-ink-600">Who you bill, and how many documents each one has.</p>
      </div>

      <Suspense fallback={<div className="h-64 animate-pulse rounded-xl border border-ink-200 bg-white" />}>
        <ClientsSection />
      </Suspense>
    </div>
  );
}

async function ClientsSection() {
  await requireToken();

  const clients = await apiFetch<Paginated<Client>>("/api/clients?per_page=100");

  return (
    <div className="grid gap-4 lg:grid-cols-3">
      <section className="overflow-hidden rounded-xl border border-ink-200 bg-white lg:col-span-2">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-ink-200 text-left text-xs uppercase tracking-wider text-ink-500">
              <th className="px-5 py-3 font-medium">Name</th>
              <th className="px-5 py-3 font-medium">Company</th>
              <th className="px-5 py-3 font-medium">Email</th>
              <th className="px-5 py-3 text-right font-medium">Documents</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-ink-100">
            {clients.data.map((client) => (
              <tr key={client.id} className="hover:bg-ink-50">
                <td className="px-5 py-3 font-medium text-ink-900">{client.name}</td>
                <td className="px-5 py-3 text-ink-700">{client.company ?? "—"}</td>
                <td className="px-5 py-3 text-ink-600">{client.email ?? "—"}</td>
                <td className="px-5 py-3 text-right text-ink-700">{client.invoices_count ?? 0}</td>
              </tr>
            ))}
            {clients.data.length === 0 ? (
              <tr>
                <td colSpan={4} className="px-5 py-10 text-center text-ink-500">
                  No clients yet. Add the first one on the right.
                </td>
              </tr>
            ) : null}
          </tbody>
        </table>
      </section>

      <section className="rounded-xl border border-ink-200 bg-white p-5">
        <h2 className="mb-3 text-sm font-semibold uppercase tracking-wider text-ink-500">
          Add a client
        </h2>
        <ClientForm />
      </section>
    </div>
  );
}
