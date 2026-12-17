/**
 * Mock payment service. No gateway, no network, no stored credentials.
 * The delay mimics a real PSP round-trip so processing states are exercised.
 */
import { isMockFailureUpi, type UpiSelection } from "@/domain/payments";
import type { PaymentKind } from "@/domain/orders";

export interface MockPaymentResult {
  ok: boolean;
  /** safe, credential-free label for the order snapshot */
  label: string;
}

const delay = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

/** Builds the safe label shown on the success screen (never raw credentials). */
export function paymentLabel(kind: PaymentKind, detail: UpiSelection | string | null): string {
  switch (kind) {
    case "upi": {
      if (detail && typeof detail === "object" && detail.kind === "app") {
        const app = { gpay: "Google Pay", phonepe: "PhonePe", paytm: "Paytm" }[detail.app];
        return `UPI · ${app}`;
      }
      // mask the UPI ID: keep handle, mask provider — demo@upi → "UPI · demo@•••"
      const id =
        detail && typeof detail === "object" && detail.kind === "id"
          ? detail.upiId
          : typeof detail === "string"
            ? detail
            : "";
      const handle = id.split("@")[0] || "upi";
      return `UPI · ${handle.slice(0, 6)}@•••`;
    }
    case "card": {
      // last four digits only, on purpose
      const last4 = typeof detail === "string" ? detail.replace(/\D/g, "").slice(-4) : "••••";
      return `Card ···· ${last4}`;
    }
    case "netbanking":
      return typeof detail === "string" ? `Net banking · ${detail}` : "Net banking";
    case "cod":
      return "Cash on delivery";
  }
}

export async function processMockPayment(args: {
  kind: PaymentKind;
  upi?: UpiSelection;
  cardLast4?: string;
  bankName?: string;
  payable: number;
}): Promise<MockPaymentResult> {
  await delay(1100);

  if (args.kind === "upi" && args.upi?.kind === "id" && isMockFailureUpi(args.upi.upiId)) {
    throw new Error("PAYMENT_DECLINED");
  }

  return {
    ok: true,
    label: paymentLabel(args.kind, args.upi ?? args.cardLast4 ?? args.bankName ?? null),
  };
}
