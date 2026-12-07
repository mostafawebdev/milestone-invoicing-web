import { Suspense } from "react";

import { AppShell } from "@/components/app-shell";
import { UserBadge } from "@/components/user-badge";

/**
 * The shell for every signed-in page. The user badge reads the session, so it
 * streams in behind a Suspense boundary while the rest of the shell renders.
 */
export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  return (
    <AppShell
      userSlot={
        <Suspense fallback={<div className="h-9 w-40 animate-pulse rounded-full bg-ink-100" />}>
          <UserBadge />
        </Suspense>
      }
    >
      {children}
    </AppShell>
  );
}
