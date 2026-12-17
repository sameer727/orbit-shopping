import { useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { CreditCard, Landmark, Banknote, Smartphone, ShieldCheck } from "lucide-react";
import { useShoppingStore } from "@/store/shoppingStore";
import { computeTotals, isCodEligible } from "@/domain/pricing";
import { getProduct, getVariant } from "@/data/products";
import { getBank } from "@/data/banks";
import { ADDRESSES, STATES } from "@/data/addresses";
import {
  BRAND_LABEL,
  DEMO_CARDS,
  UPI_APPS,
  detectCardBrand,
  formatCardNumber,
  validateAddressInput,
  validateCard,
  validateNetBanking,
  validateUpiId,
  type CardInput,
  type UpiSelection,
} from "@/domain/payments";
import { processMockPayment } from "@/services/mockPayment";
import type { PaymentKind } from "@/domain/orders";
import PriceSummary from "@/components/bag/PriceSummary";
import Button from "@/components/ui/Button";

type PaymentTab = PaymentKind;

const TABS: { id: PaymentTab; label: string; icon: typeof Smartphone }[] = [
  { id: "upi", label: "UPI", icon: Smartphone },
  { id: "card", label: "Card", icon: CreditCard },
  { id: "netbanking", label: "Net banking", icon: Landmark },
  { id: "cod", label: "Cash on delivery", icon: Banknote },
];

export default function CheckoutPage() {
  const navigate = useNavigate();
  const items = useShoppingStore((s) => s.items);
  const appliedCouponCode = useShoppingStore((s) => s.appliedCouponCode);
  const couponNotice = useShoppingStore((s) => s.couponNotice);
  const checkoutPhase = useShoppingStore((s) => s.checkoutPhase);
  const completedOrder = useShoppingStore((s) => s.completedOrder);
  const beginCheckout = useShoppingStore((s) => s.beginCheckout);
  const completeOrder = useShoppingStore((s) => s.completeOrder);
  const cancelCheckout = useShoppingStore((s) => s.cancelCheckout);
  const selectAddress = useShoppingStore((s) => s.selectAddress);
  const addAddress = useShoppingStore((s) => s.addAddress);
  const updateAddress = useShoppingStore((s) => s.updateAddress);

  // stable references: selectors must not create fresh arrays per call
  const customAddresses = useShoppingStore((s) => s.customAddresses);
  const addresses = useMemo(() => [...ADDRESSES, ...customAddresses], [customAddresses]);
  const selectedAddressId = useShoppingStore((s) => s.selectedAddressId);
  const totals = computeTotals(items, appliedCouponCode);

  const [tab, setTab] = useState<PaymentTab>("upi");
  const [upi, setUpi] = useState<UpiSelection>({ kind: "id", upiId: "" });
  const [card, setCard] = useState<CardInput>({
    number: "",
    expiryMonth: "",
    expiryYear: "",
    cvv: "",
    name: "",
  });
  const [bankId, setBankId] = useState<string | null>(null);
  const [addressErrors, setAddressErrors] = useState<Record<string, string>>({});
  const [showAddressForm, setShowAddressForm] = useState(false);
  const [editingAddress, setEditingAddress] = useState<string | null>(null);
  const [payError, setPayError] = useState<string | null>(null);

  const selectedAddress = addresses.find((a) => a.id === selectedAddressId) ?? addresses[0];

  const codAvailable = isCodEligible(totals.payable);

  // if COD was selected and becomes ineligible after a price change, fall back to UPI
  const effectiveTab: PaymentTab = tab === "cod" && !codAvailable ? "upi" : tab;

  const cardErrors = useMemo(() => (tab === "card" ? validateCard(card) : {}), [tab, card]);
  const upiError = useMemo(
    () => (tab === "upi" && upi.kind === "id" ? validateUpiId(upi.upiId) : { ok: true }),
    [tab, upi],
  );
  const bankError = useMemo(
    () => (tab === "netbanking" ? validateNetBanking(bankId) : { ok: true }),
    [tab, bankId],
  );

  const paymentValid =
    effectiveTab === "upi"
      ? upi.kind === "app" || upiError.ok === true
      : effectiveTab === "card"
        ? Object.keys(cardErrors).length === 0 && card.number !== ""
        : effectiveTab === "netbanking"
          ? bankError.ok === true
          : codAvailable;

  const canPay =
    items.length > 0 &&
    !!selectedAddress &&
    paymentValid &&
    checkoutPhase === "idle" &&
    !completedOrder &&
    !couponNotice;

  if (items.length === 0 && !completedOrder) {
    return (
      <div className="pt-6" data-testid="checkout-empty">
        <div className="flex flex-col items-center gap-3 border-2 border-dashed border-ink/40 px-6 py-20 text-center">
          <h1 className="font-display text-2xl font-bold tracking-tight">
            Nothing to check out
          </h1>
          <p className="max-w-sm text-sm text-ink-soft">
            Your bag is empty. Add something first, then come back.
          </p>
          <Link
            to="/"
            className="mt-1 border-2 border-ink bg-ink px-5 py-3 font-display text-sm font-bold text-cream shadow-hard-sm"
          >
            Browse the catalogue
          </Link>
        </div>
      </div>
    );
  }

  if (completedOrder) {
    // back-navigation into checkout after the order was placed
    return (
      <div className="pt-6" data-testid="checkout-already-placed">
        <div className="mx-auto mt-10 flex max-w-md flex-col items-center gap-3 border-2 border-ink bg-card px-6 py-12 text-center">
          <ShieldCheck size={40} aria-hidden="true" className="text-success" />
          <h1 className="font-display text-2xl font-bold tracking-tight">
            Order {completedOrder.orderId} is already placed
          </h1>
          <p className="text-sm text-ink-soft">
            This bag has been checked out. Start a new order to shop again.
          </p>
          <div className="mt-2 flex gap-3">
            <Link
              to="/success"
              className="border-2 border-ink bg-card px-4 py-2 font-display text-sm font-bold shadow-hard-sm"
            >
              View order
            </Link>
            <Link
              to="/"
              className="border-2 border-ink bg-orange px-4 py-2 font-display text-sm font-bold shadow-hard-sm"
            >
              New order
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const handlePay = async () => {
    if (checkoutPhase !== "idle") return;
    if (!selectedAddress) return;
    // synchronous guard — beginCheckout flips the phase atomically
    if (!beginCheckout()) return;

    setPayError(null);
    try {
      const result = await processMockPayment({
        kind: effectiveTab,
        upi: effectiveTab === "upi" ? upi : undefined,
        cardLast4: effectiveTab === "card" ? card.number.replace(/\D/g, "") : undefined,
        bankName:
          effectiveTab === "netbanking" && bankId
            ? (getBank(bankId)?.name ?? bankId)
            : undefined,
        payable: totals.payable,
      });
      completeOrder({
        totals,
        couponCode: appliedCouponCode,
        paymentLabel: result.label,
        paymentKind: effectiveTab,
        address: selectedAddress,
      });
      navigate("/success");
    } catch {
      cancelCheckout();
      setPayError("Payment failed. Nothing was charged — please try again.");
    } finally {
      // clear sensitive inputs after completion or abandonment
      setCard({ number: "", expiryMonth: "", expiryYear: "", cvv: "", name: "" });
    }
  };

  return (
    <div className="pt-6">
      <div className="border-b-2 border-ink pb-4">
        <p className="mono-label text-orange-ink">Step 3 of 3 — almost there</p>
        <h1 className="mt-1 font-display text-3xl font-bold tracking-tight sm:text-4xl">
          Checkout
        </h1>
      </div>

      <div
        className="mt-4 border-2 border-orange bg-orange/10 px-3 py-2 text-sm font-medium"
        role="note"
      >
        <ShieldCheck size={16} className="mr-1.5 inline" aria-hidden="true" />
        Demo checkout — use only the provided fictional payment details. No real payment will be
        processed.
      </div>

      {couponNotice && (
        <div
          role="status"
          className="mt-3 border-2 border-error/50 bg-error/10 px-3 py-2 text-sm text-error-ink"
          data-testid="checkout-coupon-notice"
        >
          {couponNotice.reason} Review your bag and pick a payment method again.
        </div>
      )}
      {payError && (
        <div
          role="alert"
          className="mt-3 border-2 border-error bg-error/10 px-3 py-2 text-sm font-medium text-error-ink"
          data-testid="payment-error"
        >
          {payError}
        </div>
      )}

      <div className="mt-6 grid gap-8 lg:grid-cols-[1fr_20rem] lg:items-start">
        <div className="space-y-8">
          {/* ── Delivery ─────────────────────────────────────────────── */}
          <section aria-labelledby="address-heading" className="border-2 border-ink bg-card">
            <h2
              id="address-heading"
              className="border-b border-ink/15 px-4 py-3 font-display text-base font-bold tracking-tight"
            >
              1 · Delivery address
              <span className="mono-label ml-2 font-normal text-ink-soft">demo data only</span>
            </h2>
            <div className="p-4">
              <div
                role="radiogroup"
                aria-label="Saved addresses"
                className="grid gap-3 sm:grid-cols-2"
              >
                {addresses.map((a) => {
                  const active = a.id === selectedAddress?.id;
                  return (
                    <div
                      key={a.id}
                      className={`relative border-2 p-3 transition-colors ${
                        active ? "border-ink bg-cream" : "border-ink/25 bg-card"
                      }`}
                      data-testid={`address-${a.id}`}
                    >
                      <label className="flex items-start gap-2">
                        <input
                          type="radio"
                          name="address"
                          checked={active}
                          onChange={() => selectAddress(a.id)}
                          className="mt-1 accent-[#191919]"
                        />
                        <span>
                          <span className="mono-label text-ink-soft">{a.label}</span>
                          <span className="block text-sm font-bold">{a.fullName}</span>
                          <span className="block text-sm text-ink-soft">
                            {a.line1}
                            {a.line2 ? `, ${a.line2}` : ""}, {a.city}, {a.state} — {a.pin}
                          </span>
                          <span className="mono-label block text-ink-soft">+91 {a.phone}</span>
                        </span>
                      </label>
                      <button
                        onClick={() => {
                          setEditingAddress(a.id);
                          setShowAddressForm(true);
                        }}
                        className="mono-label mt-2 border-b border-ink pb-px hover:text-orange-ink"
                        aria-label={`Edit ${a.label} address`}
                      >
                        Edit
                      </button>
                    </div>
                  );
                })}
                <button
                  onClick={() => {
                    setEditingAddress(null);
                    setShowAddressForm(true);
                  }}
                  className="border-2 border-dashed border-ink/50 p-3 text-left transition-colors hover:border-ink"
                  data-testid="add-address-btn"
                >
                  <span className="font-display text-sm font-bold">+ Add a new address</span>
                  <span className="block text-sm text-ink-soft">
                    Mock address book — nothing leaves your browser.
                  </span>
                </button>
              </div>

              {showAddressForm && (
                <AddressForm
                  key={editingAddress ?? "new"}
                  addressId={editingAddress}
                  initial={
                    editingAddress ? addresses.find((a) => a.id === editingAddress) : undefined
                  }
                  errors={addressErrors}
                  onSubmit={(values, id) => {
                    const errs = validateAddressInput(values);
                    setAddressErrors(errs);
                    if (Object.keys(errs).length > 0) return;
                    if (id) {
                      updateAddress({ id, ...values, label: values.label });
                    } else {
                      addAddress({
                        id: `addr-${Date.now().toString(36)}`,
                        ...values,
                        label: values.label || "Other",
                      });
                    }
                    setShowAddressForm(false);
                    setEditingAddress(null);
                    setAddressErrors({});
                  }}
                  onCancel={() => {
                    setShowAddressForm(false);
                    setEditingAddress(null);
                    setAddressErrors({});
                  }}
                />
              )}
            </div>
          </section>

          {/* ── Payment ──────────────────────────────────────────────── */}
          <section aria-labelledby="payment-heading" className="border-2 border-ink bg-card">
            <h2
              id="payment-heading"
              className="border-b border-ink/15 px-4 py-3 font-display text-base font-bold tracking-tight"
            >
              2 · Payment method
            </h2>

            <div
              role="tablist"
              aria-label="Payment methods"
              className="flex border-b border-ink/15"
            >
              {TABS.map(({ id, label, icon: Icon }) => {
                const disabled = id === "cod" && !codAvailable;
                const active = effectiveTab === id;
                return (
                  <button
                    key={id}
                    role="tab"
                    aria-label={label}
                    aria-selected={active}
                    aria-controls={`panel-${id}`}
                    id={`tab-${id}`}
                    disabled={disabled}
                    onClick={() => setTab(id)}
                    data-testid={`tab-${id}`}
                    className={`mono-label flex flex-1 items-center justify-center gap-1.5 border-b-2 px-2 py-3 transition-colors sm:gap-2 ${
                      active ? "border-ink text-ink" : "border-transparent text-ink-soft"
                    } ${disabled ? "cursor-not-allowed opacity-40" : "hover:bg-sand"}`}
                  >
                    <Icon size={15} aria-hidden="true" />
                    <span className="hidden sm:inline">{label}</span>
                  </button>
                );
              })}
            </div>

            <div className="p-4">
              {effectiveTab === "cod" && !codAvailable && (
                <p className="text-sm font-medium text-error-ink" data-testid="cod-unavailable">
                  Cash on delivery is available for orders below ₹5,000 only. Your payable
                  amount is ₹{(totals.payable / 100).toLocaleString("en-IN")}.
                </p>
              )}

              {effectiveTab === "upi" && (
                <div id="panel-upi" role="tabpanel" aria-labelledby="tab-upi">
                  <p className="mono-label mb-2 text-ink-soft">Pay with an app</p>
                  <div className="flex flex-wrap gap-2">
                    {UPI_APPS.map((app) => {
                      const active = upi.kind === "app" && upi.app === app.id;
                      return (
                        <button
                          key={app.id}
                          onClick={() => setUpi({ kind: "app", app: app.id })}
                          aria-pressed={active}
                          data-testid={`upi-app-${app.id}`}
                          className={`border-2 px-4 py-2 text-sm font-bold transition-colors ${
                            active ? "border-ink bg-ink text-cream" : "border-ink hover:bg-sand"
                          }`}
                        >
                          {app.name}
                        </button>
                      );
                    })}
                  </div>
                  <div className="mt-4">
                    <label htmlFor="upi-id" className="mono-label text-ink-soft">
                      or enter a UPI ID
                    </label>
                    <input
                      id="upi-id"
                      value={upi.kind === "id" ? upi.upiId : ""}
                      onChange={(e) => setUpi({ kind: "id", upiId: e.target.value })}
                      placeholder="demo@upi"
                      autoComplete="off"
                      aria-invalid={
                        upi.kind === "id" && upi.upiId && !upiError.ok ? true : undefined
                      }
                      aria-describedby={
                        upi.kind === "id" && upi.upiId && !upiError.ok
                          ? "upi-error"
                          : "upi-hint"
                      }
                      data-testid="upi-id-input"
                      className="mt-1.5 w-full max-w-xs border-2 border-ink bg-cream px-3 py-2 font-mono text-sm"
                    />
                    {upi.kind === "id" && upi.upiId && !upiError.ok ? (
                      <p
                        id="upi-error"
                        role="alert"
                        className="mt-1.5 text-sm font-medium text-error-ink"
                      >
                        {upiError.error}
                      </p>
                    ) : (
                      <p id="upi-hint" className="mono-label mt-1.5 text-ink-soft">
                        Try demo@upi · fail@upi simulates a failure
                      </p>
                    )}
                  </div>
                </div>
              )}

              {effectiveTab === "card" && (
                <div id="panel-card" role="tabpanel" aria-labelledby="tab-card">
                  <CardFields card={card} onChange={setCard} errors={cardErrors} />
                  <p className="mono-label mt-3 text-ink-soft">
                    Demo fixtures — Visa {DEMO_CARDS.visa.replace(/(\d{4})(?=\d)/g, "$1 ")} · MC{" "}
                    {DEMO_CARDS.mastercard.replace(/(\d{4})(?=\d)/g, "$1 ")} · RuPay{" "}
                    {DEMO_CARDS.rupay.replace(/(\d{4})(?=\d)/g, "$1 ")} · any future expiry
                  </p>
                </div>
              )}

              {effectiveTab === "netbanking" && (
                <div id="panel-netbanking" role="tabpanel" aria-labelledby="tab-netbanking">
                  <p className="mono-label mb-2 text-ink-soft">Popular banks</p>
                  <BankPicker bankId={bankId} onSelect={setBankId} popularOnly />
                  <details className="mt-3">
                    <summary className="cursor-pointer text-sm font-medium underline decoration-dotted underline-offset-2">
                      All banks
                    </summary>
                    <div className="mt-2">
                      <BankPicker bankId={bankId} onSelect={setBankId} />
                    </div>
                  </details>
                  {!bankError.ok && bankId !== null && (
                    <p role="alert" className="mt-2 text-sm font-medium text-error-ink">
                      {bankError.error}
                    </p>
                  )}
                  <p className="mono-label mt-3 text-ink-soft">
                    Mock only — no bank login is ever shown or collected.
                  </p>
                </div>
              )}

              {effectiveTab === "cod" && codAvailable && (
                <div id="panel-cod" role="tabpanel" aria-labelledby="tab-cod">
                  <p className="text-sm">
                    Pay <strong>₹{(totals.payable / 100).toLocaleString("en-IN")}</strong> in
                    cash when your order arrives. Keep exact change handy.
                  </p>
                </div>
              )}
            </div>
          </section>
        </div>

        {/* ── Sticky summary ───────────────────────────────────────── */}
        <aside className="lg:sticky lg:top-6" aria-label="Order summary">
          <PriceSummary totals={totals} appliedCouponCode={appliedCouponCode} />
          <ul className="mt-4 border-2 border-ink bg-card p-3" data-testid="checkout-items">
            {items.map((item) => (
              <li key={`${item.productId}::${item.variantId}`} className="py-1 text-sm">
                <CheckoutItemLine
                  productId={item.productId}
                  variantId={item.variantId}
                  quantity={item.quantity}
                />
              </li>
            ))}
          </ul>

          {/* desktop pay button */}
          <div className="mt-4 hidden lg:block">
            <Button
              variant="accent"
              size="lg"
              className="w-full"
              disabled={!canPay}
              loading={checkoutPhase === "processing"}
              onClick={handlePay}
              data-testid="pay-button"
            >
              {checkoutPhase === "processing"
                ? "Processing…"
                : effectiveTab === "cod"
                  ? `Place order · ₹${Math.round(totals.payable / 100).toLocaleString("en-IN")}`
                  : `Pay ₹${Math.round(totals.payable / 100).toLocaleString("en-IN")}`}
            </Button>
            {!paymentValid && (
              <p className="mono-label mt-2 text-ink-soft">
                Complete the payment details to continue
              </p>
            )}
          </div>
        </aside>
      </div>

      {/* mobile sticky pay bar */}
      <div className="fixed inset-x-0 bottom-0 z-40 border-t-2 border-ink bg-cream px-4 pb-[calc(env(safe-area-inset-bottom)+0.75rem)] pt-3 lg:hidden">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-3">
          <div>
            <p className="mono-label text-ink-soft">Amount payable</p>
            <p className="font-display text-lg font-bold" data-testid="mobile-payable">
              ₹{Math.round(totals.payable / 100).toLocaleString("en-IN")}
            </p>
          </div>
          <Button
            variant="accent"
            className="min-w-40"
            disabled={!canPay}
            loading={checkoutPhase === "processing"}
            onClick={handlePay}
            data-testid="pay-button-mobile"
          >
            {checkoutPhase === "processing"
              ? "Processing…"
              : effectiveTab === "cod"
                ? "Place order"
                : "Pay now"}
          </Button>
        </div>
      </div>
      {/* spacer so the sticky bar never covers the footer content */}
      <div className="h-20 lg:hidden" aria-hidden="true" />
    </div>
  );
}

/* ── helpers ──────────────────────────────────────────────────────────────── */

function CheckoutItemLine({
  productId,
  variantId,
  quantity,
}: {
  productId: string;
  variantId: string;
  quantity: number;
}) {
  const product = getProduct(productId);
  const variant = product ? getVariant(product, variantId) : undefined;
  if (!product || !variant) return null;
  return (
    <span className="flex items-center justify-between gap-2">
      <span className="truncate">
        {product.name} · {variant.name} × {quantity}
      </span>
      <span className="font-mono">{`₹${Math.round((product.price * quantity) / 100).toLocaleString("en-IN")}`}</span>
    </span>
  );
}

function CardFields({
  card,
  onChange,
  errors,
}: {
  card: CardInput;
  onChange: (c: CardInput) => void;
  errors: Record<string, string>;
}) {
  const brand = detectCardBrand(card.number);
  return (
    <div className="grid grid-cols-2 gap-3" data-testid="card-form">
      <div className="col-span-2">
        <label htmlFor="card-number" className="mono-label text-ink-soft">
          Card number {brand && <span className="text-orange-ink">· {BRAND_LABEL[brand]}</span>}
        </label>
        <input
          id="card-number"
          inputMode="numeric"
          autoComplete="off"
          value={card.number}
          onChange={(e) => onChange({ ...card, number: formatCardNumber(e.target.value) })}
          placeholder="4111 1111 1111 1111"
          aria-invalid={errors.number ? true : undefined}
          aria-describedby={errors.number ? "card-number-error" : undefined}
          data-testid="card-number"
          className="mt-1.5 w-full border-2 border-ink bg-cream px-3 py-2 font-mono text-sm"
        />
        {errors.number && (
          <p
            id="card-number-error"
            role="alert"
            className="mt-1 text-sm font-medium text-error-ink"
          >
            {errors.number}
          </p>
        )}
      </div>
      <div>
        <label htmlFor="card-expiry" className="mono-label text-ink-soft">
          Expiry (MM/YY)
        </label>
        <div className="mt-1.5 flex gap-1.5">
          <input
            id="card-expiry"
            inputMode="numeric"
            placeholder="MM"
            maxLength={2}
            autoComplete="off"
            value={card.expiryMonth}
            onChange={(e) =>
              onChange({ ...card, expiryMonth: e.target.value.replace(/\D/g, "") })
            }
            aria-label="Expiry month"
            data-testid="card-expiry-month"
            className="w-full border-2 border-ink bg-cream px-3 py-2 text-center font-mono text-sm"
          />
          <span aria-hidden="true" className="self-center font-bold">
            /
          </span>
          <input
            inputMode="numeric"
            placeholder="YY"
            maxLength={2}
            autoComplete="off"
            value={card.expiryYear}
            onChange={(e) =>
              onChange({ ...card, expiryYear: e.target.value.replace(/\D/g, "") })
            }
            aria-label="Expiry year"
            data-testid="card-expiry-year"
            className="w-full border-2 border-ink bg-cream px-3 py-2 text-center font-mono text-sm"
          />
        </div>
      </div>
      <div>
        <label htmlFor="card-cvv" className="mono-label text-ink-soft">
          CVV
        </label>
        <input
          id="card-cvv"
          type="password"
          inputMode="numeric"
          placeholder="•••"
          maxLength={4}
          autoComplete="off"
          value={card.cvv}
          onChange={(e) => onChange({ ...card, cvv: e.target.value.replace(/\D/g, "") })}
          aria-invalid={errors.cvv ? true : undefined}
          aria-describedby={errors.cvv ? "card-cvv-error" : undefined}
          data-testid="card-cvv"
          className="mt-1.5 w-full border-2 border-ink bg-cream px-3 py-2 font-mono text-sm"
        />
      </div>
      <div className="col-span-2">
        <label htmlFor="card-name" className="mono-label text-ink-soft">
          Name on card
        </label>
        <input
          id="card-name"
          autoComplete="off"
          value={card.name}
          onChange={(e) => onChange({ ...card, name: e.target.value })}
          aria-invalid={errors.name ? true : undefined}
          aria-describedby={errors.name ? "card-name-error" : undefined}
          data-testid="card-name"
          className="mt-1.5 w-full border-2 border-ink bg-cream px-3 py-2 text-sm"
        />
      </div>
      {(errors.expiry || errors.cvv || errors.name) && (
        <div className="col-span-2 space-y-1">
          {errors.expiry && (
            <p role="alert" className="text-sm font-medium text-error-ink">
              {errors.expiry}
            </p>
          )}
          {errors.cvv && (
            <p id="card-cvv-error" role="alert" className="text-sm font-medium text-error-ink">
              {errors.cvv}
            </p>
          )}
          {errors.name && (
            <p id="card-name-error" role="alert" className="text-sm font-medium text-error-ink">
              {errors.name}
            </p>
          )}
        </div>
      )}
    </div>
  );
}

function BankPicker({
  bankId,
  onSelect,
  popularOnly = false,
}: {
  bankId: string | null;
  onSelect: (id: string) => void;
  popularOnly?: boolean;
}) {
  const banks = popularOnly
    ? [
        { id: "sbi", name: "State Bank of India", initials: "SB" },
        { id: "hdfc", name: "HDFC Bank", initials: "HD" },
        { id: "icici", name: "ICICI Bank", initials: "IC" },
        { id: "axis", name: "Axis Bank", initials: "AX" },
        { id: "kotak", name: "Kotak Mahindra Bank", initials: "KO" },
      ]
    : [
        { id: "sbi", name: "State Bank of India", initials: "SB" },
        { id: "hdfc", name: "HDFC Bank", initials: "HD" },
        { id: "icici", name: "ICICI Bank", initials: "IC" },
        { id: "axis", name: "Axis Bank", initials: "AX" },
        { id: "kotak", name: "Kotak Mahindra Bank", initials: "KO" },
        { id: "pnb", name: "Punjab National Bank", initials: "PN" },
        { id: "baroda", name: "Bank of Baroda", initials: "BO" },
        { id: "canara", name: "Canara Bank", initials: "CA" },
        { id: "union", name: "Union Bank of India", initials: "UB" },
        { id: "idfc", name: "IDFC First Bank", initials: "ID" },
        { id: "yes", name: "Yes Bank", initials: "YE" },
        { id: "indusind", name: "IndusInd Bank", initials: "IN" },
        { id: "federal", name: "Federal Bank", initials: "FE" },
        { id: "bandhan", name: "Bandhan Bank", initials: "BA" },
        { id: "rbl", name: "RBL Bank", initials: "RB" },
      ];

  return (
    <div
      className="grid grid-cols-3 gap-2 sm:grid-cols-4"
      role="radiogroup"
      aria-label="Choose a bank"
    >
      {banks.map((b) => {
        const active = bankId === b.id;
        return (
          <button
            key={b.id}
            onClick={() => onSelect(b.id)}
            aria-pressed={active}
            data-testid={popularOnly ? `bank-${b.id}` : `bankfull-${b.id}`}
            className={`flex flex-col items-center gap-1 border-2 px-2 py-3 transition-colors ${
              active ? "border-ink bg-ink text-cream" : "border-ink/25 hover:border-ink"
            }`}
          >
            <span className="font-mono text-sm font-bold">{b.initials}</span>
            <span className="text-center text-[0.65rem] leading-tight">{b.name}</span>
          </button>
        );
      })}
    </div>
  );
}

interface AddressFormValues {
  fullName: string;
  phone: string;
  line1: string;
  line2?: string;
  city: string;
  state: string;
  pin: string;
  label: string;
}

function AddressForm({
  addressId,
  initial,
  errors,
  onSubmit,
  onCancel,
}: {
  addressId: string | null;
  initial?: AddressFormValues;
  errors: Record<string, string>;
  onSubmit: (values: AddressFormValues, id: string | null) => void;
  onCancel: () => void;
}) {
  const [values, setValues] = useState<AddressFormValues>(
    initial ?? {
      fullName: "",
      phone: "",
      line1: "",
      line2: "",
      city: "",
      state: "Karnataka",
      pin: "",
      label: "Other",
    },
  );
  const set = (k: keyof AddressFormValues) => (e: { target: { value: string } }) =>
    setValues((v) => ({ ...v, [k]: e.target.value }));

  const field = (
    name: keyof AddressFormValues,
    label: string,
    props: Record<string, string> = {},
    testId?: string,
  ) => (
    <div>
      <label htmlFor={`af-${name}`} className="mono-label text-ink-soft">
        {label}
      </label>
      <input
        id={`af-${name}`}
        value={(values[name] as string) ?? ""}
        onChange={set(name)}
        aria-invalid={errors[name] ? true : undefined}
        aria-describedby={errors[name] ? `af-${name}-error` : undefined}
        data-testid={testId}
        className="mt-1 w-full border-2 border-ink bg-cream px-3 py-2 text-sm"
        {...props}
      />
      {errors[name] && (
        <p
          id={`af-${name}-error`}
          role="alert"
          className="mt-1 text-sm font-medium text-error-ink"
        >
          {errors[name]}
        </p>
      )}
    </div>
  );

  return (
    <form
      className="mt-4 border-2 border-dashed border-ink/50 p-4"
      data-testid="address-form"
      onSubmit={(e) => {
        e.preventDefault();
        onSubmit(values, addressId);
      }}
    >
      <p className="mono-label mb-3 text-ink-soft">
        {addressId ? "Edit address" : "New address"} — demo only, stored in your browser
      </p>
      <div className="grid gap-3 sm:grid-cols-2">
        {field("fullName", "Full name", { autoComplete: "off" }, "af-fullName")}
        {field(
          "phone",
          "Phone (10 digits)",
          { inputMode: "numeric", maxLength: "10" },
          "af-phone",
        )}
        {field("line1", "Address line 1", {}, "af-line1")}
        {field("line2", "Address line 2 (optional)", {}, "af-line2")}
        {field("city", "City", {}, "af-city")}
        <div>
          <label htmlFor="af-state" className="mono-label text-ink-soft">
            State
          </label>
          <select
            id="af-state"
            value={values.state}
            onChange={set("state")}
            data-testid="af-state"
            className="mt-1 w-full border-2 border-ink bg-cream px-3 py-2 text-sm"
          >
            {STATES.map((s) => (
              <option key={s}>{s}</option>
            ))}
          </select>
        </div>
        {field(
          "pin",
          "PIN code (6 digits)",
          { inputMode: "numeric", maxLength: "6" },
          "af-pin",
        )}
        {field("label", "Label (Home, Work…)", {}, "af-label")}
      </div>
      <div className="mt-4 flex justify-end gap-2">
        <Button variant="ghost" type="button" onClick={onCancel}>
          Cancel
        </Button>
        <Button variant="primary" type="submit" data-testid="address-save">
          Save address
        </Button>
      </div>
    </form>
  );
}
