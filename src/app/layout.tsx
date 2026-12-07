import type { Metadata } from "next";

import "./globals.css";

export const metadata: Metadata = {
  title: "Milestone — invoicing for freelancers",
  description:
    "Quotes, invoices and clients in one place. A Next.js and TypeScript client for the Milestone API.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className="h-full">
      <body className="min-h-full">{children}</body>
    </html>
  );
}
