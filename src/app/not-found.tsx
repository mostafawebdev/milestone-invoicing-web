import Link from "next/link";

export default function NotFound() {
  return (
    <main className="mx-auto flex min-h-full max-w-lg flex-col items-start justify-center gap-3 px-5 py-16">
      <p className="text-xs font-medium uppercase tracking-wider text-ink-500">404</p>
      <h1 className="text-xl font-semibold text-ink-900">That page does not exist</h1>
      <p className="text-sm text-ink-600">
        The document may have been deleted, or the link may be wrong.
      </p>
      <Link href="/invoices" className="text-sm font-medium text-brand-600 hover:text-brand-700">
        Back to invoices
      </Link>
    </main>
  );
}
