"use client";

import { NavLink } from "./nav-link";

/**
 * Client component because it reads the current path to highlight the section.
 * The shell wraps it in a Suspense boundary.
 */
export function SidebarNav() {
  return (
    <nav className="flex gap-1 lg:flex-col">
      <NavLink href="/">Dashboard</NavLink>
      <NavLink href="/invoices">Invoices &amp; quotes</NavLink>
      <NavLink href="/clients">Clients</NavLink>
    </nav>
  );
}
