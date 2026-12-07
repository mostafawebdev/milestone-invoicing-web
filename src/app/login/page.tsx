import { redirect } from "next/navigation";
import { Suspense } from "react";

import { LoginForm } from "@/components/login-form";
import { getToken } from "@/lib/session";

export const metadata = {
  title: "Sign in — Milestone",
};

export default function LoginPage() {
  return (
    <main className="flex min-h-full items-center justify-center px-5 py-12">
      <Suspense fallback={null}>
        <AlreadySignedIn />
      </Suspense>

      <div className="grid w-full max-w-4xl overflow-hidden rounded-2xl border border-ink-200 bg-white shadow-sm md:grid-cols-2">
        <div className="flex flex-col justify-between gap-8 bg-brand-700 p-8 text-white">
          <div className="flex items-center gap-2">
            <span className="flex size-8 items-center justify-center rounded-lg bg-white/15 text-sm font-bold">
              M
            </span>
            <span className="text-base font-semibold tracking-tight">Milestone</span>
          </div>

          <div>
            <h1 className="text-2xl font-semibold leading-snug tracking-tight">
              Quotes and invoices, without the spreadsheet.
            </h1>
            <p className="mt-3 text-sm leading-relaxed text-brand-100/80">
              A Next.js and TypeScript client for a Laravel API. Sign in with the demo account to
              see five clients, six invoices and four quotes.
            </p>
          </div>

          <p className="text-xs text-brand-100/60">
            Demo data only. No real client or customer information.
          </p>
        </div>

        <div className="p-8">
          <h2 className="text-lg font-semibold text-ink-900">Sign in</h2>
          <p className="mt-1 mb-6 text-sm text-ink-600">
            Demo credentials are filled in already.
          </p>

          <LoginForm demoEmail="demo@milestone.test" demoPassword="password" />
        </div>
      </div>
    </main>
  );
}

/** A signed-in visitor goes straight to the dashboard. */
async function AlreadySignedIn() {
  const token = await getToken();

  if (token) {
    redirect("/");
  }

  return null;
}
