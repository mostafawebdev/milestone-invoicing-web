/**
 * The shapes the Laravel API returns. Kept in one file so a change in the API
 * shows up as a type error in the components that read it.
 */

export type DocumentType = "invoice" | "quote";

export type InvoiceStatus =
  | "draft"
  | "sent"
  | "paid"
  | "void"
  | "accepted"
  | "declined";

export interface Client {
  id: number;
  name: string;
  company: string | null;
  email: string | null;
  phone: string | null;
  address: string | null;
  notes: string | null;
  invoices_count?: number;
  created_at: string;
  updated_at: string;
}

export interface InvoiceItem {
  id: number;
  description: string;
  quantity: number;
  unit_price: number;
  unit_price_formatted: string;
  line_total: number;
  line_total_formatted: string;
  position: number;
}

export interface Invoice {
  id: number;
  type: DocumentType;
  type_label: string;
  number: string;
  status: InvoiceStatus;
  status_label: string;
  currency: string;
  issue_date: string;
  due_date: string | null;
  tax_rate: number;
  subtotal: number;
  tax_total: number;
  total: number;
  subtotal_formatted: string;
  tax_total_formatted: string;
  total_formatted: string;
  notes: string | null;
  sent_at: string | null;
  paid_at: string | null;
  is_overdue: boolean;
  is_editable: boolean;
  converted_invoice_id: number | null;
  items_count?: number;
  client?: Client;
  items?: InvoiceItem[];
  created_at: string;
  updated_at: string;
}

export interface PaginationMeta {
  current_page: number;
  last_page: number;
  per_page: number;
  total: number;
}

export interface Paginated<T> {
  data: T[];
  meta: PaginationMeta;
}

export interface Summary {
  counts: {
    drafts: number;
    invoices_sent: number;
    invoices_paid: number;
    quotes_awaiting_reply: number;
  };
  money: {
    currency: string;
    outstanding: number;
    paid_this_month: number;
    overdue: number;
  }[];
  recent: Invoice[];
}

export interface AuthUser {
  id: number;
  name: string;
  email: string;
}

/** The error body Laravel returns for a 422 validation failure. */
export interface ValidationErrorBody {
  message: string;
  errors: Record<string, string[]>;
}
