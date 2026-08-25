"use client";

import Image from "next/image";
import Link from "next/link";
import { Heart, Trash2, Minus, Plus } from "lucide-react";
import type { CartItem as CartItemType } from "@/types";
import { Price } from "@/components/ui/Price";
import { Button } from "@/components/ui/Button";
import { useCart } from "@/context/CartContext";
import { useFavorites } from "@/context/FavoritesContext";
import { useToast } from "@/context/ToastContext";
import { formatPrice } from "@/lib/format";
import { cn } from "@/lib/utils";

interface CartItemProps {
  item: CartItemType;
}

export function CartItemRow({ item }: CartItemProps) {
  const { updateQuantity, removeItem } = useCart();
  const { toggleFavorite, isFavorite } = useFavorites();
  const { showToast } = useToast();
  const { product, quantity } = item;

  return (
    <div className="rounded-2xl border border-border/50 bg-card p-3 sm:p-4">
      <div className="flex gap-3 sm:gap-4">
        <Link
          href={`/product/${product.slug}`}
          className="relative size-20 shrink-0 overflow-hidden rounded-xl sm:size-24"
        >
          <Image src={product.images[0]} alt={product.name} fill className="object-cover" sizes="96px" />
        </Link>

        <div className="flex min-w-0 flex-1 flex-col">
          <div className="flex items-start justify-between gap-2">
            <div className="min-w-0 flex-1">
              <Link href={`/product/${product.slug}`}>
                <h3 className="line-clamp-2 text-sm font-medium leading-snug hover:text-primary sm:text-base">
                  {product.name}
                </h3>
              </Link>
              <p className="mt-0.5 text-xs text-muted-foreground">{product.brand}</p>
            </div>
            <div className="flex shrink-0 gap-0.5 sm:hidden">
              <Button
                variant="ghost"
                size="icon"
                className="size-8"
                onClick={() => {
                  toggleFavorite(product.id);
                  showToast("به علاقه‌مندی‌ها اضافه شد", "info");
                }}
                aria-label="علاقه‌مندی"
              >
                <Heart className={cn("size-4", isFavorite(product.id) && "fill-red-500 text-red-500")} />
              </Button>
              <Button
                variant="ghost"
                size="icon"
                className="size-8 text-destructive"
                onClick={() => {
                  removeItem(product.id);
                  showToast("از سبد خرید حذف شد", "info");
                }}
                aria-label="حذف"
              >
                <Trash2 className="size-4" />
              </Button>
            </div>
          </div>

          <div className="mt-auto flex items-end justify-between gap-2 pt-3">
            <div className="flex items-center rounded-xl border border-border bg-muted/30">
              <button
                type="button"
                className="flex size-8 items-center justify-center text-muted-foreground hover:text-foreground disabled:opacity-40"
                onClick={() => updateQuantity(product.id, quantity - 1)}
                disabled={quantity <= 1}
                aria-label="کاهش"
              >
                <Minus className="size-3.5" />
              </button>
              <span className="min-w-8 text-center text-sm font-medium">{quantity}</span>
              <button
                type="button"
                className="flex size-8 items-center justify-center text-muted-foreground hover:text-foreground disabled:opacity-40"
                onClick={() => updateQuantity(product.id, quantity + 1)}
                disabled={quantity >= product.stock}
                aria-label="افزایش"
              >
                <Plus className="size-3.5" />
              </button>
            </div>
            <Price
              price={product.price * quantity}
              discountPrice={product.discountPrice ? product.discountPrice * quantity : undefined}
              size="sm"
            />
          </div>
        </div>

        {/* Desktop actions */}
        <div className="hidden shrink-0 flex-col gap-1 sm:flex">
          <Button
            variant="ghost"
            size="icon"
            className="size-8"
            onClick={() => {
              toggleFavorite(product.id);
              showToast("به علاقه‌مندی‌ها اضافه شد", "info");
            }}
            aria-label="علاقه‌مندی"
          >
            <Heart className={cn("size-4", isFavorite(product.id) && "fill-red-500 text-red-500")} />
          </Button>
          <Button
            variant="ghost"
            size="icon"
            className="size-8 text-destructive hover:text-destructive"
            onClick={() => {
              removeItem(product.id);
              showToast("از سبد خرید حذف شد", "info");
            }}
            aria-label="حذف"
          >
            <Trash2 className="size-4" />
          </Button>
        </div>
      </div>
    </div>
  );
}

interface CartSummaryProps {
  subtotal: number;
  shipping: number;
  discount: number;
  total: number;
  showCheckout?: boolean;
  compact?: boolean;
}

export function CartSummary({
  subtotal,
  shipping,
  discount,
  total,
  showCheckout = true,
  compact = false,
}: CartSummaryProps) {
  return (
    <div className={cn("rounded-2xl border border-border/50 bg-card", compact ? "p-4" : "p-5")}>
      <h2 className={cn("font-semibold", compact ? "mb-3 text-sm" : "mb-4")}>خلاصه سفارش</h2>
      <div className="space-y-2 text-sm">
        <div className="flex justify-between gap-2">
          <span className="text-muted-foreground">جمع کل</span>
          <span className="shrink-0">{formatPrice(subtotal)}</span>
        </div>
        <div className="flex justify-between gap-2">
          <span className="text-muted-foreground">هزینه ارسال</span>
          <span className="shrink-0">{shipping === 0 ? "رایگان" : formatPrice(shipping)}</span>
        </div>
        {discount > 0 && (
          <div className="flex justify-between gap-2 text-emerald-600">
            <span>تخفیف</span>
            <span className="shrink-0">-{formatPrice(discount)}</span>
          </div>
        )}
        {subtotal > 0 && subtotal < 2000000 && (
          <p className="text-xs text-muted-foreground">
            {formatPrice(2000000 - subtotal)} تا ارسال رایگان
          </p>
        )}
        <div className="flex justify-between gap-2 border-t border-border pt-2 font-bold">
          <span>مبلغ نهایی</span>
          <span className="shrink-0 text-primary">{formatPrice(total)}</span>
        </div>
      </div>
      {showCheckout && (
        <Button asChild className="mt-4 w-full" size={compact ? "default" : "lg"}>
          <Link href="/checkout">ادامه فرایند خرید</Link>
        </Button>
      )}
    </div>
  );
}
