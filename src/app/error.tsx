"use client";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <main className="mx-auto flex min-h-full max-w-lg flex-col items-start justify-center gap-4 px-5 py-16">
      <h1 className="text-xl font-semibold text-ink-900">That did not work</h1>
      <p className="text-sm text-ink-600">{error.message}</p>
      <div className="flex gap-2">
        <button
          onClick={reset}
          className="rounded-lg bg-brand-600 px-4 py-2 text-sm font-medium text-white hover:bg-brand-700"
        >
          Try again
        </button>
        <a
          href="/"
          className="rounded-lg border border-ink-200 px-4 py-2 text-sm text-ink-800 hover:bg-ink-50"
        >
          Back to the dashboard
        </a>
      </div>
    </main>
  );
}
