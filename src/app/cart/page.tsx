"use client";

import Link from "next/link";
import { ShoppingCart, ArrowRight, Trash2 } from "lucide-react";
import { useCart } from "@/context/CartContext";
import { CartItemRow, CartSummary } from "@/components/cart/CartComponents";
import { EmptyState } from "@/components/ui/EmptyState";
import { Breadcrumb } from "@/components/ui/Breadcrumb";
import { Button } from "@/components/ui/Button";
import { formatPrice } from "@/lib/format";
import { toPersianDigits } from "@/lib/format";
import { useToast } from "@/context/ToastContext";

export default function CartPage() {
  const { items, subtotal, shipping, discount, total, itemCount, clearCart } = useCart();
  const { showToast } = useToast();

  if (items.length === 0) {
    return (
      <div className="container mx-auto min-w-0 px-4 py-8 pb-24 sm:py-10">
        <EmptyState
          icon={<ShoppingCart className="size-10" />}
          title="سبد خرید خالی است"
          description="هنوز محصولی به سبد خرید اضافه نکرده‌اید. محصولات را مرور کنید."
          actionLabel="مشاهده محصولات"
          actionHref="/shop"
        />
      </div>
    );
  }

  return (
    <div className="container mx-auto min-w-0 px-4 py-4 pb-36 sm:py-6 md:py-10 md:pb-10">
      <Breadcrumb
        items={[{ label: "خانه", href: "/" }, { label: "سبد خرید" }]}
        className="mb-3 sm:mb-4"
      />

      <div className="mb-4 flex flex-wrap items-center justify-between gap-3 sm:mb-6">
        <h1 className="text-lg font-bold sm:text-xl md:text-2xl">
          سبد خرید ({toPersianDigits(itemCount)} کالا)
        </h1>
        <div className="flex gap-2">
          <Button asChild variant="outline" size="sm" className="hidden sm:inline-flex">
            <Link href="/shop">
              <ArrowRight className="size-4" />
              ادامه خرید
            </Link>
          </Button>
          <Button
            variant="ghost"
            size="sm"
            className="text-destructive hover:text-destructive"
            onClick={() => {
              clearCart();
              showToast("سبد خرید خالی شد", "info");
            }}
          >
            <Trash2 className="size-4" />
            <span className="hidden sm:inline">خالی کردن</span>
          </Button>
        </div>
      </div>

      <div className="grid min-w-0 gap-4 lg:grid-cols-[1fr_320px] lg:gap-6 xl:grid-cols-[1fr_340px]">
        {/* Items */}
        <div className="min-w-0 space-y-3">
          {items.map((item) => (
            <CartItemRow key={item.product.id} item={item} />
          ))}

          {/* Mobile summary inline */}
          <div className="lg:hidden">
            <CartSummary
              subtotal={subtotal}
              shipping={shipping}
              discount={discount}
              total={total}
              showCheckout={false}
              compact
            />
          </div>
        </div>

        {/* Desktop sidebar */}
        <div className="hidden min-w-0 lg:block">
          <div className="sticky top-24 space-y-4">
            <CartSummary
              subtotal={subtotal}
              shipping={shipping}
              discount={discount}
              total={total}
            />
            <div className="rounded-2xl border border-border/50 bg-card p-4 text-sm">
              <p className="font-medium">مزایای خرید</p>
              <ul className="mt-2 space-y-1.5 text-xs text-muted-foreground">
                <li>✓ ضمانت اصالت کالا</li>
                <li>✓ ارسال سریع ۱ تا ۳ روز</li>
                <li>✓ ۷ روز ضمانت بازگشت</li>
              </ul>
            </div>
          </div>
        </div>
      </div>

      {/* Mobile sticky checkout */}
      <div
        className="fixed inset-x-0 z-40 border-t border-border bg-white/95 backdrop-blur-xl md:hidden"
        style={{ bottom: "calc(4rem + env(safe-area-inset-bottom))" }}
      >
        <div className="container mx-auto flex items-center gap-3 px-4 py-3">
          <div className="min-w-0 shrink">
            <p className="text-[10px] text-muted-foreground">مبلغ نهایی</p>
            <p className="truncate text-base font-bold text-primary">{formatPrice(total)}</p>
          </div>
          <Button asChild size="lg" className="min-w-0 flex-1">
            <Link href="/checkout">ادامه خرید</Link>
          </Button>
        </div>
      </div>
    </div>
  );
}
