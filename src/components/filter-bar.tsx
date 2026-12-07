import Link from "next/link";

interface FilterBarProps {
  type: string;
  status: string;
  search: string;
}

/**
 * A plain GET form: the filters live in the URL, so the list is shareable and
 * the browser's back button behaves the way people expect.
 */
export function FilterBar({ type, status, search }: FilterBarProps) {
  return (
    <form method="get" className="flex flex-wrap items-end gap-3 rounded-xl border border-ink-200 bg-white p-4">
      <div>
        <label htmlFor="type" className="mb-1 block text-xs font-medium text-ink-600">
          Type
        </label>
        <select
          id="type"
          name="type"
          defaultValue={type}
          className="rounded-lg border border-ink-300 bg-white px-3 py-2 text-sm"
        >
          <option value="">All</option>
          <option value="invoice">Invoices</option>
          <option value="quote">Quotes</option>
        </select>
      </div>

      <div>
        <label htmlFor="status" className="mb-1 block text-xs font-medium text-ink-600">
          Status
        </label>
        <select
          id="status"
          name="status"
          defaultValue={status}
          className="rounded-lg border border-ink-300 bg-white px-3 py-2 text-sm"
        >
          <option value="">Any</option>
          <option value="draft">Draft</option>
          <option value="sent">Sent</option>
          <option value="paid">Paid</option>
          <option value="accepted">Accepted</option>
          <option value="declined">Declined</option>
          <option value="void">Void</option>
        </select>
      </div>

      <div className="min-w-48 flex-1">
        <label htmlFor="search" className="mb-1 block text-xs font-medium text-ink-600">
          Search
        </label>
        <input
          id="search"
          name="search"
          defaultValue={search}
          placeholder="Document number or client"
          className="w-full rounded-lg border border-ink-300 px-3 py-2 text-sm"
        />
      </div>

      <button
        type="submit"
        className="rounded-lg bg-brand-600 px-4 py-2 text-sm font-medium text-white hover:bg-brand-700"
      >
        Apply
      </button>

      <Link
        href="/invoices"
        className="rounded-lg border border-ink-200 px-4 py-2 text-sm text-ink-700 hover:bg-ink-50"
      >
        Reset
      </Link>
    </form>
  );
}
