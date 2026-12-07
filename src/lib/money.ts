/**
 * Money arrives from the API as integer minor units (piastres, cents) and is
 * only turned into a decimal string for display or for a form field.
 */

/** The number on its own, for places that show the currency separately. */
export function formatAmount(minor: number): string {
  return new Intl.NumberFormat("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(minor / 100);
}

export function formatMinor(minor: number, currency: string): string {
  const amount = new Intl.NumberFormat("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(minor / 100);

  return `${amount} ${currency}`;
}

/**
 * "450" -> 45000, "450.5" -> 45050, "450.555" -> null, "abc" -> null.
 * Parsing by hand avoids the float rounding that `Math.round(450.5 * 100)`
 * gets wrong for values like 1.005.
 */
export function toMinorUnits(input: string): number | null {
  const trimmed = input.trim().replace(/,/g, "");
  if (!/^\d+(\.\d{1,2})?$/.test(trimmed)) {
    return null;
  }

  const [whole, fraction = ""] = trimmed.split(".");
  const minor = Number(whole) * 100 + Number(fraction.padEnd(2, "0"));

  return Number.isSafeInteger(minor) ? minor : null;
}

export function toDecimalString(minor: number): string {
  return (minor / 100).toFixed(2);
}

export function lineTotalMinor(quantity: number, unitPriceMinor: number): number {
  return Math.round(quantity * unitPriceMinor);
}
