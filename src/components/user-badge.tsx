import { signOut } from "@/actions/auth";
import { getCurrentUser } from "@/lib/auth";

/**
 * Reads the session, so it renders inside a Suspense boundary in the shell.
 */
export async function UserBadge() {
  const user = await getCurrentUser();

  return (
    <div className="flex items-center gap-3">
      <div className="hidden text-right sm:block">
        <p className="text-sm font-medium text-ink-900">{user.name}</p>
        <p className="text-xs text-ink-600">{user.email}</p>
      </div>
      <div className="flex size-9 items-center justify-center rounded-full bg-brand-100 text-sm font-semibold text-brand-700">
        {initials(user.name)}
      </div>
      <form action={signOut}>
        <button
          type="submit"
          className="rounded-lg border border-ink-200 px-3 py-1.5 text-sm text-ink-700 transition-colors hover:border-ink-300 hover:bg-ink-50"
        >
          Sign out
        </button>
      </form>
    </div>
  );
}

function initials(name: string): string {
  return name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("");
}
