/** Money is always stored as integer paise (₹1 = 100 paise) to avoid float errors. */

export function rupees(paise: number): number {
  return paise / 100;
}

export function paiseOf(rupees: number): number {
  return Math.round(rupees * 100);
}

const inrFormatter = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  maximumFractionDigits: 0,
});

const inrFormatterWithPaise = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

/** Format integer paise as Indian-rupee currency, e.g. 449900 -> "₹4,499". */
export function formatINR(paise: number, opts?: { withPaise?: boolean }): string {
  const value = rupees(paise);
  return opts?.withPaise ? inrFormatterWithPaise.format(value) : inrFormatter.format(value);
}

/** Format a bare rupee number with Indian grouping (no symbol), e.g. "1,299". */
export function formatRupeeNumber(paise: number): string {
  return new Intl.NumberFormat("en-IN", { maximumFractionDigits: 0 }).format(rupees(paise));
}

/** Round-half-up to the nearest paise (used for percentage discounts). */
export function roundToPaise(amountInPaise: number): number {
  return Math.floor(amountInPaise + 0.5);
}
