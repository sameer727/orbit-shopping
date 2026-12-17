import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import ProductCard from "@/components/product/ProductCard";
import VariantSheet from "@/components/product/VariantSheet";
import PriceSummary from "@/components/bag/PriceSummary";
import FreeDeliveryMeter from "@/components/bag/FreeDeliveryMeter";
import { getProduct } from "@/data/products";
import { computeTotals } from "@/domain/pricing";
import { useShoppingStore } from "@/store/shoppingStore";
import type { CartItem } from "@/types";

const keyboard = getProduct("k75-keyboard")!;

describe("ProductCard", () => {
  it("shows brand, name, struck MRP and derived discount", () => {
    render(<ProductCard product={keyboard} index={0} onAdd={() => {}} />);
    expect(screen.getByText("Orbit Labs")).toBeInTheDocument();
    expect(screen.getByText("K75 Mechanical Keyboard")).toBeInTheDocument();
    expect(screen.getByText("₹5,999")).toBeInTheDocument(); // struck MRP
    expect(screen.getByText(/25% off/)).toBeInTheDocument(); // (5999-4499)/5999 = 25%
    expect(screen.getByRole("button", { name: /Add to Bag/ })).toBeInTheDocument();
  });
});

describe("VariantSheet", () => {
  function setup() {
    const onClose = vi.fn();
    render(<VariantSheet product={keyboard} open onClose={onClose} />);
    return { onClose };
  }

  it("requires a variant before adding", async () => {
    const user = userEvent.setup();
    setup();
    await user.click(screen.getByTestId("variant-add"));
    expect(screen.getByRole("alert")).toHaveTextContent(/Choose a colour/);
  });

  it("adds the selected variant and closes", async () => {
    const user = userEvent.setup();
    useShoppingStore.setState({ items: [] });
    let closed = false;
    render(<VariantSheet product={keyboard} open onClose={() => (closed = true)} />);
    await user.click(screen.getByRole("button", { name: /Signal Orange/ }));
    await user.click(screen.getByTestId("variant-add"));
    expect(useShoppingStore.getState().items).toEqual([
      { productId: "k75-keyboard", variantId: "signal", quantity: 1 },
    ]);
    await new Promise((r) => setTimeout(r, 700));
    expect(closed).toBe(true);
  });
});

describe("PriceSummary", () => {
  const items: CartItem[] = [
    { productId: "k75-keyboard", variantId: "graphite", quantity: 1 },
    { productId: "pulse-mouse", variantId: "graphite", quantity: 1 },
  ];

  it("renders every pricing row from the shared engine", () => {
    const totals = computeTotals(items, "LAUNCH15");
    render(<PriceSummary totals={totals} appliedCouponCode="LAUNCH15" />);
    const summary = screen.getByTestId("price-summary");
    expect(within(summary).getByTestId("total-mrp")).toHaveTextContent("₹7,998");
    expect(within(summary).getByTestId("product-discount")).toHaveTextContent("− ₹2,200");
    expect(within(summary).getByTestId("coupon-discount")).toHaveTextContent("− ₹300");
    expect(within(summary).getByTestId("delivery-fee")).toHaveTextContent("FREE");
    expect(within(summary).getByTestId("amount-payable")).toHaveTextContent("₹5,498");
    expect(within(summary).getByTestId("total-savings")).toHaveTextContent("₹2,500");
  });

  it("omits the coupon row when no coupon is applied", () => {
    const totals = computeTotals(items, null);
    render(<PriceSummary totals={totals} appliedCouponCode={null} />);
    expect(screen.queryByTestId("coupon-discount")).not.toBeInTheDocument();
    expect(screen.getByTestId("delivery-fee")).toHaveTextContent("FREE");
  });
});

describe("FreeDeliveryMeter", () => {
  it("asks for the exact missing amount below the threshold", () => {
    const totals = computeTotals(
      [{ productId: "grid-desk-mat", variantId: "graphite", quantity: 1 }],
      null,
    );
    render(<FreeDeliveryMeter totals={totals} />);
    expect(screen.getByTestId("free-delivery-remaining")).toHaveTextContent("301");
  });

  it("celebrates earned free delivery", () => {
    const totals = computeTotals(
      [{ productId: "k75-keyboard", variantId: "graphite", quantity: 1 }],
      null,
    );
    render(<FreeDeliveryMeter totals={totals} />);
    expect(screen.getByTestId("free-delivery-earned")).toHaveTextContent(
      /unlocked free delivery/,
    );
  });
});
