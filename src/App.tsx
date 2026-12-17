import { Route, Routes, useLocation } from "react-router-dom";
import { useEffect } from "react";
import { AnimatePresence, MotionConfig } from "motion/react";
import CatalogPage from "@/pages/CatalogPage";
import BagPage from "@/pages/BagPage";
import CouponsPage from "@/pages/CouponsPage";
import CheckoutPage from "@/pages/CheckoutPage";
import SuccessPage from "@/pages/SuccessPage";
import NotFoundPage from "@/pages/NotFoundPage";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import PageTransition from "@/components/motion/PageTransition";
import { useShoppingStore } from "@/store/shoppingStore";

export default function App() {
  const revalidateCoupon = useShoppingStore((s) => s.revalidateCoupon);
  const location = useLocation();

  // re-validate the applied coupon whenever the tab regains focus (time may have passed)
  useEffect(() => {
    const onFocus = () => revalidateCoupon();
    window.addEventListener("focus", onFocus);
    return () => window.removeEventListener("focus", onFocus);
  }, [revalidateCoupon]);

  return (
    <MotionConfig reducedMotion="user">
      <div className="studio-grid flex min-h-dvh flex-col">
        <Header />
        <main id="main" className="mx-auto w-full max-w-7xl flex-1 px-4 pb-20 sm:px-6">
          <AnimatePresence mode="wait">
            <Routes location={location} key={location.pathname}>
              <Route
                path="/"
                element={
                  <PageTransition>
                    <CatalogPage />
                  </PageTransition>
                }
              />
              <Route
                path="/bag"
                element={
                  <PageTransition>
                    <BagPage />
                  </PageTransition>
                }
              />
              <Route
                path="/coupons"
                element={
                  <PageTransition>
                    <CouponsPage />
                  </PageTransition>
                }
              />
              <Route
                path="/checkout"
                element={
                  <PageTransition>
                    <CheckoutPage />
                  </PageTransition>
                }
              />
              <Route
                path="/success"
                element={
                  <PageTransition>
                    <SuccessPage />
                  </PageTransition>
                }
              />
              <Route
                path="*"
                element={
                  <PageTransition>
                    <NotFoundPage />
                  </PageTransition>
                }
              />
            </Routes>
          </AnimatePresence>
        </main>
        <Footer />
      </div>
    </MotionConfig>
  );
}
