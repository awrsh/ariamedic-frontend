"use client";

import { Checkout } from "@/components/ui/checkout-block";
import { Breadcrumb } from "@/components/ui/Breadcrumb";

export default function CheckoutPage() {
  return (
    <div className="container mx-auto px-4 py-6 pb-32 md:py-10 md:pb-10">
      <Breadcrumb
        items={[
          { label: "خانه", href: "/" },
          { label: "سبد خرید", href: "/cart" },
          { label: "تسویه حساب" },
        ]}
        className="mb-4"
      />
      <Checkout />
    </div>
  );
}
