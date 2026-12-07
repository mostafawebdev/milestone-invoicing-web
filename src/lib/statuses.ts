import type { DocumentType, InvoiceStatus } from "./types";

/**
 * The moves the API will accept, mirrored here so the page only offers buttons
 * that work. The API is still the one enforcing the rules.
 */
const NEXT_STATUSES: Record<DocumentType, Partial<Record<InvoiceStatus, InvoiceStatus[]>>> = {
  invoice: {
    draft: ["sent", "paid", "void"],
    sent: ["paid", "void"],
  },
  quote: {
    draft: ["sent", "void"],
    sent: ["accepted", "declined", "void"],
    declined: ["sent", "void"],
  },
};

const LABELS: Record<InvoiceStatus, string> = {
  draft: "Draft",
  sent: "Sent",
  paid: "Paid",
  void: "Void",
  accepted: "Accepted",
  declined: "Declined",
};

export function nextStatuses(type: DocumentType, status: InvoiceStatus): InvoiceStatus[] {
  return NEXT_STATUSES[type][status] ?? [];
}

export function statusLabel(status: InvoiceStatus): string {
  return LABELS[status];
}

export function actionLabel(status: InvoiceStatus): string {
  switch (status) {
    case "sent":
      return "Mark as sent";
    case "paid":
      return "Mark as paid";
    case "accepted":
      return "Mark as accepted";
    case "declined":
      return "Mark as declined";
    case "void":
      return "Void";
    default:
      return status;
  }
}
