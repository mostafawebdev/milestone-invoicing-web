import Link from "next/link";
import { Suspense, type ReactNode } from "react";

import { SidebarNav } from "./sidebar-nav";

interface AppShellProps {
  children: ReactNode;
  userSlot: ReactNode;
}

export function AppShell({ children, userSlot }: AppShellProps) {
  return (
    <div className="flex min-h-full flex-col lg:flex-row">
      <aside className="flex shrink-0 flex-col gap-6 bg-brand-700 px-4 py-5 lg:w-64 lg:py-7">
        <Link href="/" className="flex items-center gap-2 px-2">
          <span className="flex size-8 items-center justify-center rounded-lg bg-white/15 text-sm font-bold text-white">
            M
          </span>
          <span className="text-base font-semibold tracking-tight text-white">Milestone</span>
        </Link>

        <Suspense
          fallback={
            <div className="flex flex-col gap-2 px-3" aria-hidden>
              {[0, 1, 2].map((key) => (
                <div key={key} className="h-5 w-32 animate-pulse rounded bg-white/10" />
              ))}
            </div>
          }
        >
          <SidebarNav />
        </Suspense>

        <div className="mt-auto hidden rounded-lg bg-white/5 p-3 text-xs leading-relaxed text-brand-100/70 lg:block">
          <p className="font-medium text-brand-100">Demo workspace</p>
          <p>Data comes from the Laravel API on port 8000.</p>
        </div>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex items-center justify-between gap-4 border-b border-ink-200 bg-white px-5 py-3 lg:px-8">
          <p className="text-sm text-ink-600">Invoicing for freelancers</p>
          {userSlot}
        </header>

        <main className="flex-1 px-5 py-6 lg:px-8 lg:py-8">{children}</main>
      </div>
    </div>
  );
}
