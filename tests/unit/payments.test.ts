import { describe, expect, it } from "vitest";
import {
  DEMO_CARDS,
  codAvailability,
  detectCardBrand,
  formatCardNumber,
  isMockFailureUpi,
  luhnValid,
  validateAddressInput,
  validateCard,
  validateNetBanking,
  validateUpiId,
} from "@/domain/payments";

describe("UPI validation", () => {
  it("accepts the demo id format", () => {
    expect(validateUpiId("demo@upi").ok).toBe(true);
    expect(validateUpiId("sameer.pay@okhdfc").ok).toBe(true);
  });

  it("rejects malformed ids", () => {
    expect(validateUpiId("demo").ok).toBe(false);
    expect(validateUpiId("@upi").ok).toBe(false);
    expect(validateUpiId("demo@").ok).toBe(false);
    expect(validateUpiId("demo @upi").ok).toBe(false);
    expect(validateUpiId("").ok).toBe(false);
    expect(validateUpiId("a@b").ok).toBe(false); // handle too short
  });

  it("flags the mock failure trigger", () => {
    expect(isMockFailureUpi("fail@upi")).toBe(true);
    expect(isMockFailureUpi("demo@upi")).toBe(false);
  });
});

describe("card validation", () => {
  it("detects the three supported demo brands", () => {
    expect(detectCardBrand("4111111111111111")).toBe("visa");
    expect(detectCardBrand("5500000000000004")).toBe("mastercard");
    expect(detectCardBrand("6011111111111117")).toBe("rupay");
    expect(detectCardBrand("378282246310005")).toBeNull(); // amex → unsupported in demo
  });

  it("formats card numbers in groups of four", () => {
    expect(formatCardNumber("4111111111111111")).toBe("4111 1111 1111 1111");
    expect(formatCardNumber("4111-1111")).toBe("4111 1111");
  });

  it("checks the Luhn checksum", () => {
    expect(luhnValid("4111111111111111")).toBe(true);
    expect(luhnValid("4111111111111112")).toBe(false);
  });

  it("accepts the supported synthetic fixtures", () => {
    const now = new Date("2026-12-17T00:00:00");
    for (const number of Object.values(DEMO_CARDS)) {
      const errors = validateCard(
        { number, expiryMonth: "12", expiryYear: "28", cvv: "123", name: "Sameer Kumar" },
        now,
      );
      expect(errors).toEqual({});
    }
  });

  it("rejects an expired card", () => {
    const now = new Date("2026-12-17T00:00:00");
    const errors = validateCard(
      {
        number: DEMO_CARDS.visa,
        expiryMonth: "11",
        expiryYear: "26",
        cvv: "123",
        name: "Sameer",
      },
      now,
    );
    expect(errors.expiry).toMatch(/expired/i);
  });

  it("accepts an expiry in the current month", () => {
    const now = new Date("2026-12-17T00:00:00");
    const errors = validateCard(
      {
        number: DEMO_CARDS.visa,
        expiryMonth: "12",
        expiryYear: "26",
        cvv: "123",
        name: "Sameer",
      },
      now,
    );
    expect(errors.expiry).toBeUndefined();
  });

  it("rejects an invalid expiry month", () => {
    const now = new Date("2026-12-17T00:00:00");
    const errors = validateCard(
      {
        number: DEMO_CARDS.visa,
        expiryMonth: "13",
        expiryYear: "28",
        cvv: "123",
        name: "Sameer",
      },
      now,
    );
    expect(errors.expiry).toMatch(/01 and 12/);
  });

  it("rejects bad CVV and missing name", () => {
    const now = new Date("2026-12-17T00:00:00");
    const errors = validateCard(
      { number: DEMO_CARDS.visa, expiryMonth: "12", expiryYear: "28", cvv: "12", name: "" },
      now,
    );
    expect(errors.cvv).toMatch(/3 or 4/);
    expect(errors.name).toBeTruthy();
  });

  it("rejects an unknown card type", () => {
    const now = new Date("2026-12-17T00:00:00");
    const errors = validateCard(
      {
        number: "378282246310005",
        expiryMonth: "12",
        expiryYear: "28",
        cvv: "123",
        name: "Sameer",
      },
      now,
    );
    expect(errors.number).toMatch(/Visa, Mastercard and RuPay/);
  });

  it("rejects a checksum failure", () => {
    const now = new Date("2026-12-17T00:00:00");
    const errors = validateCard(
      {
        number: "4111111111111112",
        expiryMonth: "12",
        expiryYear: "28",
        cvv: "123",
        name: "Sameer",
      },
      now,
    );
    expect(errors.number).toMatch(/checksum/);
  });
});

describe("net banking validation", () => {
  it("requires a bank selection", () => {
    expect(validateNetBanking(null).ok).toBe(false);
    expect(validateNetBanking("hdfc").ok).toBe(true);
    expect(validateNetBanking("not-a-bank").ok).toBe(false);
  });
});

describe("cash on delivery eligibility", () => {
  it("is available strictly below ₹5,000", () => {
    expect(codAvailability(4999_99).available).toBe(true);
    expect(codAvailability(5000_00).available).toBe(false);
    expect(codAvailability(5000_01).available).toBe(false);
  });
});

describe("address validation", () => {
  const valid = {
    fullName: "Aarav Sharma",
    phone: "9876543210",
    line1: "402, Nest Residency",
    city: "Bengaluru",
    state: "Karnataka",
    pin: "560038",
    label: "Home",
  };

  it("accepts a valid address", () => {
    expect(validateAddressInput(valid)).toEqual({});
  });

  it("reports field errors", () => {
    const errors = validateAddressInput({ ...valid, phone: "12345", pin: "12", fullName: "" });
    expect(errors.phone).toBeTruthy();
    expect(errors.pin).toBeTruthy();
    expect(errors.fullName).toBeTruthy();
  });
});
