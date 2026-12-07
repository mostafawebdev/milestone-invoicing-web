import { toMinorUnits } from "./money";
import type { DocumentType } from "./types";

export interface InvoicePayloadItem {
  description: string;
  quantity: number;
  unit_price: number;
}

export interface InvoicePayload {
  type: DocumentType;
  client_id: number;
  currency: string;
  issue_date: string;
  due_date: string | null;
  tax_rate: number;
  notes: string | null;
  items: InvoicePayloadItem[];
}

export interface ParsedForm {
  payload?: InvoicePayload;
  fieldErrors?: Record<string, string[]>;
}

interface RawItem {
  description?: string;
  quantity?: string;
  unit_price?: string;
}

/**
 * Reads the invoice form into the exact JSON body the API expects.
 * Amounts typed as "450.50" become 45050 minor units here, once, so the rest of
 * the app never handles money as a float.
 */
export function readInvoiceForm(formData: FormData, includeType: boolean): ParsedForm {
  const fieldErrors: Record<string, string[]> = {};

  const clientId = Number(formData.get("client_id"));
  if (!Number.isInteger(clientId) || clientId <= 0) {
    fieldErrors.client_id = ["Choose a client."];
  }

  const currency = String(formData.get("currency") ?? "").toUpperCase();
  if (!/^[A-Z]{3}$/.test(currency)) {
    fieldErrors.currency = ["Use a three-letter currency code."];
  }

  const issueDate = String(formData.get("issue_date") ?? "");
  if (!/^\d{4}-\d{2}-\d{2}$/.test(issueDate)) {
    fieldErrors.issue_date = ["Choose an issue date."];
  }

  const dueDateInput = String(formData.get("due_date") ?? "").trim();
  const dueDate = dueDateInput === "" ? null : dueDateInput;
  if (dueDate !== null && !/^\d{4}-\d{2}-\d{2}$/.test(dueDate)) {
    fieldErrors.due_date = ["Use a date like 2026-12-15."];
  }
  if (dueDate !== null && dueDate < issueDate) {
    fieldErrors.due_date = ["The due date cannot be before the issue date."];
  }

  const taxRate = Number(formData.get("tax_rate") ?? 0);
  if (!Number.isInteger(taxRate) || taxRate < 0 || taxRate > 100) {
    fieldErrors.tax_rate = ["Tax is a whole percent between 0 and 100."];
  }

  const notes = String(formData.get("notes") ?? "").trim();

  let rawItems: RawItem[] = [];
  try {
    rawItems = JSON.parse(String(formData.get("items") ?? "[]")) as RawItem[];
  } catch {
    fieldErrors.items = ["The line items could not be read. Reload the page and try again."];
  }

  const items: InvoicePayloadItem[] = [];

  rawItems.forEach((item, index) => {
    const description = String(item.description ?? "").trim();
    const quantity = Number(String(item.quantity ?? "").trim());
    const unitPrice = toMinorUnits(String(item.unit_price ?? ""));

    if (description === "") {
      fieldErrors[`items.${index}.description`] = ["Describe the work."];
    }
    if (!Number.isFinite(quantity) || quantity <= 0) {
      fieldErrors[`items.${index}.quantity`] = ["Quantity must be more than zero."];
    }
    if (unitPrice === null) {
      fieldErrors[`items.${index}.unit_price`] = ["Use an amount like 450 or 450.50."];
    }

    items.push({
      description,
      quantity,
      unit_price: unitPrice ?? 0,
    });
  });

  if (rawItems.length === 0) {
    fieldErrors.items = ["Add at least one line item."];
  }

  if (Object.keys(fieldErrors).length > 0) {
    return { fieldErrors };
  }

  const payload: InvoicePayload = {
    type: includeType ? (String(formData.get("type") ?? "invoice") as DocumentType) : "invoice",
    client_id: clientId,
    currency,
    issue_date: issueDate,
    due_date: dueDate,
    tax_rate: taxRate,
    notes: notes === "" ? null : notes,
    items,
  };

  return { payload };
}
