import { Route, Routes } from "react-router-dom";
import { useEffect } from "react";
import { MotionConfig } from "motion/react";
import CatalogPage from "@/pages/CatalogPage";
import BagPage from "@/pages/BagPage";
import CouponsPage from "@/pages/CouponsPage";
import CheckoutPage from "@/pages/CheckoutPage";
import SuccessPage from "@/pages/SuccessPage";
import NotFoundPage from "@/pages/NotFoundPage";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import { useShoppingStore } from "@/store/shoppingStore";

export default function App() {
  const revalidateCoupon = useShoppingStore((s) => s.revalidateCoupon);

  // re-validate the applied coupon whenever the tab regains focus (time may have passed)
  useEffect(() => {
    const onFocus = () => revalidateCoupon();
    window.addEventListener("focus", onFocus);
    return () => window.removeEventListener("focus", onFocus);
  }, [revalidateCoupon]);

  return (
    <MotionConfig reducedMotion="user">
      <div className="flex min-h-dvh flex-col">
        <Header />
        <main id="main" className="mx-auto w-full max-w-6xl flex-1 px-4 pb-16 sm:px-6">
          <Routes>
            <Route path="/" element={<CatalogPage />} />
            <Route path="/bag" element={<BagPage />} />
            <Route path="/coupons" element={<CouponsPage />} />
            <Route path="/checkout" element={<CheckoutPage />} />
            <Route path="/success" element={<SuccessPage />} />
            <Route path="*" element={<NotFoundPage />} />
          </Routes>
        </main>
        <Footer />
      </div>
    </MotionConfig>
  );
}
