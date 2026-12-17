import { useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  Banknote,
  CreditCard,
  Landmark,
  ShieldCheck,
  Smartphone,
  Check,
  MapPin,
} from "lucide-react";
import { useShoppingStore } from "@/store/shoppingStore";
import { computeTotals, isCodEligible } from "@/domain/pricing";
import { getProduct, getVariant } from "@/data/products";
import { getBank, POPULAR_BANKS, ALL_BANKS } from "@/data/banks";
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
import Modal from "@/components/ui/Modal";

type PaymentTab = PaymentKind;

const TABS: { id: PaymentTab; label: string; icon: typeof Smartphone; hint: string }[] = [
  { id: "upi", label: "UPI", icon: Smartphone, hint: "Pay with an app or UPI ID" },
  { id: "card", label: "Card", icon: CreditCard, hint: "Credit or debit card" },
  { id: "netbanking", label: "Net banking", icon: Landmark, hint: "All major Indian banks" },
  { id: "cod", label: "Cash on delivery", icon: Banknote, hint: "Pay when it arrives" },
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
  const startNewOrder = useShoppingStore((s) => s.startNewOrder);
  const selectAddress = useShoppingStore((s) => s.selectAddress);
  const addAddress = useShoppingStore((s) => s.addAddress);
  const updateAddress = useShoppingStore((s) => s.updateAddress);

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
  const [addressModal, setAddressModal] = useState<{
    mode: "new" | "edit";
    id: string | null;
  } | null>(null);
  const [payError, setPayError] = useState<string | null>(null);

  const selectedAddress = addresses.find((a) => a.id === selectedAddressId) ?? addresses[0];

  const codAvailable = isCodEligible(totals.payable);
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
        <div className="mx-auto mt-8 flex max-w-lg flex-col items-center gap-3 rounded-card border border-border-subtle bg-surface px-6 py-16 text-center">
          <h1 className="text-2xl font-semibold tracking-tight">Nothing to check out</h1>
          <p className="max-w-sm text-sm leading-relaxed text-ink-secondary">
            Your bag is empty. Add something first, then come back.
          </p>
          <Link
            to="/"
            className="mt-1 rounded-[4px] bg-ink px-5 py-3 font-display text-sm font-semibold text-canvas transition-colors hover:bg-white"
          >
            Browse the catalogue
          </Link>
        </div>
      </div>
    );
  }

  if (completedOrder) {
    return (
      <div className="pt-6" data-testid="checkout-already-placed">
        <div className="mx-auto mt-8 flex max-w-md flex-col items-center gap-3 rounded-card border border-border-subtle bg-surface px-6 py-12 text-center">
          <ShieldCheck size={38} aria-hidden="true" className="text-success-ink" />
          <h1 className="text-2xl font-semibold tracking-tight">
            Order {completedOrder.orderId} is already placed
          </h1>
          <p className="text-sm leading-relaxed text-ink-secondary">
            This bag has been checked out. Start a new order to shop again.
          </p>
          <div className="mt-2 flex gap-3">
            <Link
              to="/success"
              className="rounded-[10px] border border-border-strong bg-surface px-4 py-2.5 text-sm font-medium transition-colors hover:border-ink"
            >
              View order
            </Link>
            <Link
              to="/"
              onClick={() => startNewOrder()}
              className="rounded-[4px] bg-accent px-4 py-2.5 font-display text-sm font-semibold text-canvas transition-[filter] hover:brightness-110"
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
    if (!beginCheckout()) return; // synchronous duplicate-submission guard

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
      setCard({ number: "", expiryMonth: "", expiryYear: "", cvv: "", name: "" });
    }
  };

  const payLabel =
    checkoutPhase === "processing"
      ? "Processing…"
      : effectiveTab === "cod"
        ? `Place order · ₹${Math.round(totals.payable / 100).toLocaleString("en-IN")}`
        : `Pay ₹${Math.round(totals.payable / 100).toLocaleString("en-IN")}`;

  return (
    <div className="pt-6 sm:pt-8">
      {/* progress */}
      <ol
        className="mb-6 flex items-center gap-2 text-[13px] font-medium"
        aria-label="Checkout progress"
      >
        {[
          { label: "Bag", done: true },
          { label: "Checkout", done: false, current: true },
          { label: "Confirmation", done: false },
        ].map((step, i) => (
          <li key={step.label} className="flex items-center gap-2">
            {i > 0 && <span className="h-px w-6 bg-border-strong" aria-hidden="true" />}
            <span
              className={`flex items-center gap-1.5 ${
                step.current ? "text-ink" : "text-ink-muted"
              }`}
              aria-current={step.current ? "step" : undefined}
            >
              {step.done && <Check size={13} className="text-success-ink" aria-hidden="true" />}
              {step.label}
            </span>
          </li>
        ))}
      </ol>

      <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">Checkout</h1>

      <div
        className="mt-4 flex items-start gap-2.5 rounded-card border border-accent/25 bg-accent-tint px-4 py-3 text-sm text-accent-ink"
        role="note"
      >
        <ShieldCheck size={16} className="mt-0.5 shrink-0" aria-hidden="true" />
        <p>
          <strong className="font-semibold">Demo checkout.</strong> Use only the provided
          fictional payment details — no real payment will be processed.
        </p>
      </div>

      {couponNotice && (
        <div
          role="status"
          className="mt-3 rounded-card border border-error/25 bg-error-tint px-4 py-3 text-sm text-error-ink"
          data-testid="checkout-coupon-notice"
        >
          {couponNotice.reason} Review your bag and pick a payment method again.
        </div>
      )}
      {payError && (
        <div
          role="alert"
          className="mt-3 rounded-card border border-error/30 bg-error-tint px-4 py-3 text-sm font-medium text-error-ink"
          data-testid="payment-error"
        >
          {payError}
        </div>
      )}

      <div className="mt-6 grid gap-8 lg:grid-cols-[1fr_21rem] lg:items-start">
        <div className="space-y-6">
          {/* ── Delivery address ── */}
          <section
            aria-labelledby="address-heading"
            className="rounded-card border border-border-subtle bg-surface"
          >
            <div className="flex items-center justify-between px-5 pt-4 pb-1">
              <h2 id="address-heading" className="text-base font-semibold tracking-tight">
                Delivery address
              </h2>
              <span className="text-[12px] text-ink-muted">demo data only</span>
            </div>
            <div className="p-5 pt-3">
              <div
                role="radiogroup"
                aria-label="Saved addresses"
                className="grid gap-3 sm:grid-cols-2"
              >
                {addresses.map((a) => {
                  const active = a.id === selectedAddress?.id;
                  return (
                    <label
                      key={a.id}
                      className={`relative cursor-pointer rounded-xl border p-4 transition-all duration-150 ${
                        active
                          ? "border-ink bg-canvas shadow-card"
                          : "border-border-subtle bg-surface hover:border-border-strong"
                      }`}
                      data-testid={`address-${a.id}`}
                    >
                      <span className="flex items-start gap-2.5">
                        <input
                          type="radio"
                          name="address"
                          checked={active}
                          onChange={() => selectAddress(a.id)}
                          className="mt-1 accent-[#121212]"
                        />
                        <span className="min-w-0">
                          <span className="flex items-center gap-1.5 text-[12px] font-medium tracking-wide text-ink-muted uppercase">
                            <MapPin size={11} aria-hidden="true" /> {a.label}
                          </span>
                          <span className="mt-0.5 block text-sm font-semibold">
                            {a.fullName}
                          </span>
                          <span className="block text-[13px] leading-relaxed text-ink-secondary">
                            {a.line1}
                            {a.line2 ? `, ${a.line2}` : ""}, {a.city}, {a.state} — {a.pin}
                          </span>
                          <span className="code-label mt-0.5 block text-ink-muted">
                            +91 {a.phone}
                          </span>
                        </span>
                      </span>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.preventDefault();
                          setAddressModal({ mode: "edit", id: a.id });
                        }}
                        className="mt-2 text-[13px] font-medium text-accent-ink underline-offset-2 hover:underline"
                        aria-label={`Edit ${a.label} address`}
                      >
                        Edit
                      </button>
                    </label>
                  );
                })}
                <button
                  type="button"
                  onClick={() => setAddressModal({ mode: "new", id: null })}
                  className="scroll-mb-32 rounded-xl border border-dashed border-border-strong p-4 text-left transition-colors hover:border-ink"
                  data-testid="add-address-btn"
                >
                  <span className="text-sm font-semibold">+ Add a new address</span>
                  <span className="mt-0.5 block text-[13px] text-ink-secondary">
                    Mock address book — nothing leaves your browser.
                  </span>
                </button>
              </div>
            </div>
          </section>

          {/* ── Payment ── */}
          <section
            aria-labelledby="payment-heading"
            className="rounded-card border border-border-subtle bg-surface"
          >
            <h2
              id="payment-heading"
              className="px-5 pt-4 pb-3 text-base font-semibold tracking-tight"
            >
              Payment method
            </h2>

            <div role="tablist" aria-label="Payment methods" className="px-3 pb-3">
              {TABS.map(({ id, label, icon: Icon, hint }) => {
                const disabled = id === "cod" && !codAvailable;
                const active = effectiveTab === id;
                return (
                  <button
                    key={id}
                    role="tab"
                    aria-selected={active}
                    aria-controls={`panel-${id}`}
                    id={`tab-${id}`}
                    disabled={disabled}
                    onClick={() => setTab(id)}
                    data-testid={`tab-${id}`}
                    className={`mb-2 flex w-full items-center gap-3 rounded-xl border px-4 py-3.5 text-left transition-all duration-150 last:mb-0 ${
                      active
                        ? "border-ink bg-canvas shadow-card"
                        : "border-border-subtle bg-surface hover:border-border-strong"
                    } ${disabled ? "cursor-not-allowed opacity-45" : ""}`}
                  >
                    <span
                      aria-hidden="true"
                      className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full ${
                        active ? "bg-accent text-canvas" : "bg-surface-muted text-ink-secondary"
                      }`}
                    >
                      <Icon size={16} />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block text-sm font-semibold">{label}</span>
                      <span className="block truncate text-[12.5px] text-ink-secondary">
                        {disabled
                          ? "Available for orders below ₹5,000"
                          : id === "cod" && !codAvailable
                            ? `Not available — payable is ₹${(totals.payable / 100).toLocaleString("en-IN")}`
                            : hint}
                      </span>
                    </span>
                    <span
                      aria-hidden="true"
                      className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full border-2 ${
                        active ? "border-ink bg-ink" : "border-border-strong"
                      }`}
                    >
                      {active && <Check size={11} className="text-canvas" />}
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="border-t border-border-subtle p-5">
              {effectiveTab === "cod" && !codAvailable && (
                <p className="text-sm font-medium text-error-ink" data-testid="cod-unavailable">
                  Cash on delivery is available for orders below ₹5,000 only. Your payable
                  amount is ₹{(totals.payable / 100).toLocaleString("en-IN")}.
                </p>
              )}

              {effectiveTab === "upi" && (
                <div id="panel-upi" role="tabpanel" aria-labelledby="tab-upi">
                  <p className="mb-2 text-[13px] font-medium text-ink-secondary">
                    Pay with an app
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {UPI_APPS.map((app) => {
                      const active = upi.kind === "app" && upi.app === app.id;
                      return (
                        <button
                          key={app.id}
                          onClick={() => setUpi({ kind: "app", app: app.id })}
                          aria-pressed={active}
                          data-testid={`upi-app-${app.id}`}
                          className={`flex items-center gap-2 rounded-full border px-4 py-2 text-sm font-medium transition-colors ${
                            active
                              ? "border-accent bg-accent text-canvas font-semibold"
                              : "border-border-strong bg-surface hover:border-ink"
                          }`}
                        >
                          <span aria-hidden="true" className="text-base leading-none">
                            {app.id === "gpay" ? "G" : app.id === "phonepe" ? "पे" : "₹"}
                          </span>
                          {app.name}
                        </button>
                      );
                    })}
                  </div>
                  <div className="mt-4">
                    <label
                      htmlFor="upi-id"
                      className="text-[13px] font-medium text-ink-secondary"
                    >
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
                      className="code-label mt-1.5 w-full max-w-xs rounded-[10px] border border-border-subtle bg-surface px-3.5 py-2.5 focus:border-ink"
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
                      <p id="upi-hint" className="mt-1.5 text-[12.5px] text-ink-muted">
                        Try demo@upi · fail@upi simulates a failure
                      </p>
                    )}
                  </div>
                </div>
              )}

              {effectiveTab === "card" && (
                <div id="panel-card" role="tabpanel" aria-labelledby="tab-card">
                  <CardFields card={card} onChange={setCard} errors={cardErrors} />
                  <p className="mt-3 text-[12.5px] leading-relaxed text-ink-muted">
                    Demo fixtures — Visa {DEMO_CARDS.visa.replace(/(\d{4})(?=\d)/g, "$1 ")} · MC{" "}
                    {DEMO_CARDS.mastercard.replace(/(\d{4})(?=\d)/g, "$1 ")} · RuPay{" "}
                    {DEMO_CARDS.rupay.replace(/(\d{4})(?=\d)/g, "$1 ")} · any future expiry
                  </p>
                </div>
              )}

              {effectiveTab === "netbanking" && (
                <div id="panel-netbanking" role="tabpanel" aria-labelledby="tab-netbanking">
                  <p className="mb-2 text-[13px] font-medium text-ink-secondary">
                    Popular banks
                  </p>
                  <BankPicker
                    bankId={bankId}
                    onSelect={setBankId}
                    banks={POPULAR_BANKS}
                    idPrefix="bank"
                  />
                  <details className="mt-3">
                    <summary className="cursor-pointer text-sm font-medium text-ink-secondary underline decoration-dotted underline-offset-2 select-none">
                      All banks
                    </summary>
                    <div className="mt-2.5">
                      <BankPicker
                        bankId={bankId}
                        onSelect={setBankId}
                        banks={ALL_BANKS}
                        idPrefix="bankfull"
                      />
                    </div>
                  </details>
                  {!bankError.ok && bankId !== null && (
                    <p role="alert" className="mt-2 text-sm font-medium text-error-ink">
                      {bankError.error}
                    </p>
                  )}
                  <p className="mt-3 text-[12.5px] text-ink-muted">
                    Mock only — no bank login is ever shown or collected.
                  </p>
                </div>
              )}

              {effectiveTab === "cod" && codAvailable && (
                <div id="panel-cod" role="tabpanel" aria-labelledby="tab-cod">
                  <p className="text-sm leading-relaxed">
                    Pay <strong>₹{(totals.payable / 100).toLocaleString("en-IN")}</strong> in
                    cash when your order arrives. Keep exact change handy.
                  </p>
                </div>
              )}
            </div>
          </section>
        </div>

        {/* ── Sticky summary ── */}
        <aside className="lg:sticky lg:top-24" aria-label="Order summary">
          <PriceSummary totals={totals} appliedCouponCode={appliedCouponCode} />
          <ul
            className="mt-4 divide-y divide-border-subtle rounded-card border border-border-subtle bg-surface px-4"
            data-testid="checkout-items"
          >
            {items.map((item) => (
              <li
                key={`${item.productId}::${item.variantId}`}
                className="py-2.5 text-sm first:pt-0.5 last:pb-0.5"
              >
                <CheckoutItemLine
                  productId={item.productId}
                  variantId={item.variantId}
                  quantity={item.quantity}
                />
              </li>
            ))}
          </ul>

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
              {payLabel}
            </Button>
            {!paymentValid && (
              <p className="mt-2 text-center text-[12.5px] text-ink-muted">
                Complete the payment details to continue
              </p>
            )}
          </div>
        </aside>
      </div>

      {/* mobile sticky pay bar */}
      <div className="fixed inset-x-0 bottom-0 z-40 border-t border-border-subtle bg-canvas/95 px-4 pt-3 pb-[calc(env(safe-area-inset-bottom)+0.75rem)] backdrop-blur-md lg:hidden">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-3">
          <div>
            <p className="text-[12px] text-ink-muted">Amount payable</p>
            <p
              className="tabular text-lg font-bold tracking-tight"
              data-testid="mobile-payable"
            >
              ₹{Math.round(totals.payable / 100).toLocaleString("en-IN")}
            </p>
          </div>
          <Button
            variant="accent"
            className="min-w-44"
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
      <div className="h-24 lg:hidden" aria-hidden="true" />

      {/* address add/edit modal */}
      <Modal
        open={addressModal !== null}
        onClose={() => setAddressModal(null)}
        title={addressModal?.mode === "edit" ? "Edit address" : "Add a new address"}
        description="Demo only — stored in your browser, never transmitted."
      >
        <AddressForm
          key={addressModal?.id ?? "new"}
          addressId={addressModal?.id ?? null}
          initial={
            addressModal?.id ? addresses.find((a) => a.id === addressModal.id) : undefined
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
            setAddressModal(null);
            setAddressErrors({});
          }}
          onCancel={() => {
            setAddressModal(null);
            setAddressErrors({});
          }}
        />
      </Modal>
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
      <span className="min-w-0 truncate">
        {product.name} · {variant.name} × {quantity}
      </span>
      <span className="tabular shrink-0">{`₹${Math.round((product.price * quantity) / 100).toLocaleString("en-IN")}`}</span>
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
  const inputCls =
    "mt-1.5 w-full rounded-[10px] border border-border-subtle bg-surface px-3.5 py-2.5 text-sm focus:border-ink";
  const errText = "mt-1 text-sm font-medium text-error-ink";
  return (
    <div className="grid grid-cols-2 gap-3" data-testid="card-form">
      <div className="col-span-2">
        <label htmlFor="card-number" className="text-[13px] font-medium text-ink-secondary">
          Card number{" "}
          {brand && (
            <span className="ml-1 rounded-full bg-accent-tint px-1.5 py-px text-[11px] font-semibold text-accent-ink">
              {BRAND_LABEL[brand]}
            </span>
          )}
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
          className={`${inputCls} code-label`}
        />
        {errors.number && (
          <p id="card-number-error" role="alert" className={errText}>
            {errors.number}
          </p>
        )}
      </div>
      <div>
        <label htmlFor="card-expiry" className="text-[13px] font-medium text-ink-secondary">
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
            className={`${inputCls} mt-0 text-center`}
          />
          <span aria-hidden="true" className="self-center font-semibold text-ink-muted">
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
            className={`${inputCls} mt-0 text-center`}
          />
        </div>
      </div>
      <div>
        <label htmlFor="card-cvv" className="text-[13px] font-medium text-ink-secondary">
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
          className={inputCls}
        />
      </div>
      <div className="col-span-2">
        <label htmlFor="card-name" className="text-[13px] font-medium text-ink-secondary">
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
          className={inputCls}
        />
      </div>
      {(errors.expiry || errors.cvv || errors.name) && (
        <div className="col-span-2 space-y-1">
          {errors.expiry && (
            <p role="alert" className={errText}>
              {errors.expiry}
            </p>
          )}
          {errors.cvv && (
            <p id="card-cvv-error" role="alert" className={errText}>
              {errors.cvv}
            </p>
          )}
          {errors.name && (
            <p id="card-name-error" role="alert" className={errText}>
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
  banks,
  idPrefix,
}: {
  bankId: string | null;
  onSelect: (id: string) => void;
  banks: { id: string; name: string; initials: string }[];
  idPrefix: string;
}) {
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
            data-testid={`${idPrefix}-${b.id}`}
            className={`flex flex-col items-center gap-1 rounded-xl border px-2 py-3 transition-colors ${
              active
                ? "border-ink bg-canvas shadow-card"
                : "border-border-subtle hover:border-border-strong"
            }`}
          >
            <span
              className={`code-label rounded-md px-1.5 py-0.5 text-xs font-bold ${
                active ? "bg-ink text-white" : "bg-surface-muted text-ink-secondary"
              }`}
            >
              {b.initials}
            </span>
            <span className="text-center text-[11px] leading-tight text-ink-secondary">
              {b.name}
            </span>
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

  const inputCls =
    "mt-1 w-full rounded-[10px] border border-border-subtle bg-surface px-3.5 py-2.5 text-sm focus:border-ink";

  const field = (
    name: keyof AddressFormValues,
    label: string,
    props: Record<string, string> = {},
    testId?: string,
  ) => (
    <div>
      <label htmlFor={`af-${name}`} className="text-[13px] font-medium text-ink-secondary">
        {label}
      </label>
      <input
        id={`af-${name}`}
        value={(values[name] as string) ?? ""}
        onChange={set(name)}
        aria-invalid={errors[name] ? true : undefined}
        aria-describedby={errors[name] ? `af-${name}-error` : undefined}
        data-testid={testId}
        className={inputCls}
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
      className="mt-1"
      data-testid="address-form"
      onSubmit={(e) => {
        e.preventDefault();
        onSubmit(values, addressId);
      }}
    >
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
          <label htmlFor="af-state" className="text-[13px] font-medium text-ink-secondary">
            State
          </label>
          <select
            id="af-state"
            value={values.state}
            onChange={set("state")}
            data-testid="af-state"
            className={inputCls}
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
      <div className="mt-5 flex justify-end gap-2">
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
