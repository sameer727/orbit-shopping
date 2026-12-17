import { z } from "zod";
import { getBank } from "@/data/banks";
import { isCodEligible } from "@/domain/pricing";

/* ── UPI ──────────────────────────────────────────────────────────────────── */

export const UPI_APPS = [
  { id: "gpay", name: "Google Pay" },
  { id: "phonepe", name: "PhonePe" },
  { id: "paytm", name: "Paytm" },
] as const;

export type UpiAppId = (typeof UPI_APPS)[number]["id"];

export type UpiSelection = { kind: "app"; app: UpiAppId } | { kind: "id"; upiId: string };

const UPI_ID_PATTERN = /^[a-zA-Z0-9._-]{2,}@[a-zA-Z]{2,}$/;

/** Format validation only — no real UPI account is ever contacted. */
export function validateUpiId(raw: string): { ok: boolean; error?: string } {
  const id = raw.trim();
  if (!id) return { ok: false, error: "Enter your UPI ID." };
  if (/\s/.test(id)) return { ok: false, error: "UPI ID cannot contain spaces." };
  if (!id.includes("@")) return { ok: false, error: "A UPI ID looks like name@bank." };
  const [handle, provider] = id.split("@");
  if (!handle) return { ok: false, error: "Add a username before the @." };
  if (!provider) return { ok: false, error: "Add a provider after the @ (e.g. demo@upi)." };
  if (!UPI_ID_PATTERN.test(id))
    return { ok: false, error: "Use letters, numbers, . _ or - only." };
  return { ok: true };
}

/** The demo failure trigger: any UPI ID starting with "fail" simulates a failed payment. */
export function isMockFailureUpi(upiId: string): boolean {
  return upiId.trim().toLowerCase().startsWith("fail");
}

/* ── Card ─────────────────────────────────────────────────────────────────── */

export type CardBrand = "visa" | "mastercard" | "rupay";

export interface CardInput {
  number: string;
  expiryMonth: string;
  expiryYear: string;
  cvv: string;
  name: string;
}

/** Group digits into clusters of four for display: "4111111111111111" → "4111 1111 1111 1111". */
export function formatCardNumber(raw: string): string {
  const digits = raw.replace(/\D/g, "").slice(0, 19);
  return digits.replace(/(\d{4})(?=\d)/g, "$1 ").trim();
}

/**
 * Deliberately limited demo brand detection by BIN prefix.
 * NOT production-grade network identification — see docs/DESIGN_DECISIONS.md.
 */
export function detectCardBrand(raw: string): CardBrand | null {
  const digits = raw.replace(/\D/g, "");
  if (/^4\d{0,18}$/.test(digits)) return "visa";
  if (/^(5[1-5]|2[2-7])\d{0,18}$/.test(digits)) return "mastercard";
  if (/^(60|65|81|82|508)\d{0,18}$/.test(digits)) return "rupay";
  return null;
}

export const BRAND_LABEL: Record<CardBrand, string> = {
  visa: "Visa",
  mastercard: "Mastercard",
  rupay: "RuPay",
};

/** Standard Luhn checksum. */
export function luhnValid(raw: string): boolean {
  const digits = raw.replace(/\D/g, "");
  if (digits.length < 12) return false;
  let sum = 0;
  let double = false;
  for (let i = digits.length - 1; i >= 0; i--) {
    let d = digits.charCodeAt(i) - 48; // digit char → number
    if (double) {
      d *= 2;
      if (d > 9) d -= 9;
    }
    sum += d;
    double = !double;
  }
  return sum % 10 === 0;
}

/**
 * Synthetic demo fixtures (never real cards):
 *  Visa        4111 1111 1111 1111
 *  Mastercard  5500 0000 0000 0004
 *  RuPay       6011 1111 1111 1117
 */
export const DEMO_CARDS = {
  visa: "4111111111111111",
  mastercard: "5500000000000004",
  rupay: "6011111111111117",
} as const;

export function validateCard(input: CardInput, now: Date = new Date()): Record<string, string> {
  const errors: Record<string, string> = {};

  const digits = input.number.replace(/\D/g, "");
  if (!digits) {
    errors.number = "Enter your card number.";
  } else if (digits.length < 13 || digits.length > 19) {
    errors.number = "Card number must be 13–19 digits.";
  } else if (!luhnValid(digits)) {
    errors.number = "This card number failed the checksum test.";
  } else if (!detectCardBrand(digits)) {
    errors.number = "Demo mode supports Visa, Mastercard and RuPay only.";
  }

  const month = Number(input.expiryMonth);
  if (!input.expiryMonth) {
    errors.expiry = "Enter the expiry month.";
  } else if (!/^\d{1,2}$/.test(input.expiryMonth) || month < 1 || month > 12) {
    errors.expiry = "Expiry month must be between 01 and 12.";
  }

  const year = Number(input.expiryYear);
  if (!input.expiryYear) {
    errors.expiry = errors.expiry ?? "Enter the expiry year.";
  } else if (!/^\d{2}$/.test(input.expiryYear)) {
    errors.expiry = "Use a two-digit year, e.g. 28.";
  }

  if (!errors.expiry) {
    const fullYear = 2000 + year;
    const isCurrentYear = fullYear === now.getFullYear();
    if (fullYear < now.getFullYear() || (isCurrentYear && month < now.getMonth() + 1)) {
      errors.expiry = "This card has expired.";
    } else if (fullYear > now.getFullYear() + 20) {
      errors.expiry = "Expiry year looks too far in the future.";
    }
  }

  if (!input.cvv) {
    errors.cvv = "Enter the CVV.";
  } else if (!/^\d{3,4}$/.test(input.cvv)) {
    errors.cvv = "CVV is 3 or 4 digits.";
  }

  if (!input.name.trim()) {
    errors.name = "Enter the name on the card.";
  } else if (!/^[a-zA-Z][a-zA-Z .'-]{2,}$/.test(input.name.trim())) {
    errors.name = "Enter a valid cardholder name.";
  }

  return errors;
}

/* ── Net banking & COD ────────────────────────────────────────────────────── */

export function validateNetBanking(bankId: string | null): { ok: boolean; error?: string } {
  if (!bankId) return { ok: false, error: "Select a bank to continue." };
  if (!getBank(bankId)) return { ok: false, error: "Unknown bank selected." };
  return { ok: true };
}

export function codAvailability(payable: number): {
  available: boolean;
  reason?: string;
} {
  if (isCodEligible(payable)) return { available: true };
  return {
    available: false,
    reason: "Cash on delivery is available for orders below ₹5,000 only.",
  };
}

/* ── Address (Zod) ────────────────────────────────────────────────────────── */

export const addressSchema = z.object({
  fullName: z.string().trim().min(2, "Enter the full name."),
  phone: z
    .string()
    .trim()
    .regex(/^[6-9]\d{9}$/, "Enter a 10-digit Indian mobile number."),
  line1: z.string().trim().min(4, "Enter the house / flat details."),
  line2: z.string().trim().optional(),
  city: z.string().trim().min(2, "Enter the city."),
  state: z.string().trim().min(2, "Select the state."),
  pin: z
    .string()
    .trim()
    .regex(/^\d{6}$/, "Enter a 6-digit PIN code."),
  label: z.string().trim().min(1).max(20),
});

export type AddressInput = z.infer<typeof addressSchema>;

export function validateAddressInput(input: unknown): Record<string, string> {
  const result = addressSchema.safeParse(input);
  if (result.success) return {};
  const errors: Record<string, string> = {};
  for (const issue of result.error.issues) {
    const field = issue.path[0];
    if (typeof field === "string" && !errors[field]) errors[field] = issue.message;
  }
  return errors;
}
