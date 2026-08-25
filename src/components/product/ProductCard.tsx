"use client";

import Image from "next/image";
import Link from "next/link";
import { motion } from "framer-motion";
import { Heart, Star } from "lucide-react";
import type { Product } from "@/types";
import { DiscountBadge } from "@/components/ui/Price";
import { useFavorites } from "@/context/FavoritesContext";
import { useToast } from "@/context/ToastContext";
import { cn } from "@/lib/utils";
import { formatPrice, toPersianDigits } from "@/lib/format";
import { useReducedMotion } from "@/lib/hooks";

interface ProductCardProps {
  product: Product;
  compact?: boolean;
  className?: string;
}

export function ProductCard({ product, compact = false, className }: ProductCardProps) {
  const { isFavorite, toggleFavorite } = useFavorites();
  const { showToast } = useToast();
  const reducedMotion = useReducedMotion();
  const favorited = isFavorite(product.id);
  const discountPercent = product.discountPercent ?? 0;
  const finalPrice = product.discountPrice ?? product.price;

  const handleFavorite = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    toggleFavorite(product.id);
    showToast(
      favorited ? "از علاقه‌مندی‌ها حذف شد" : "به علاقه‌مندی‌ها اضافه شد",
      "info"
    );
  };

  return (
    <motion.article
      whileHover={reducedMotion ? undefined : { y: -2 }}
      transition={{ duration: 0.2 }}
      className={cn(
        "group relative h-full overflow-hidden rounded-2xl border border-border/50 bg-card shadow-sm transition-shadow hover:shadow-md",
        className
      )}
    >
      <Link href={`/product/${product.slug}`} className="flex h-full flex-col">
        <div className="relative aspect-square shrink-0 overflow-hidden bg-muted/30">
          <Image
            src={product.images[0]}
            alt={product.name}
            fill
            draggable={false}
            sizes="(max-width: 768px) 45vw, 20vw"
            className={cn(
              "object-cover transition-transform duration-500",
              !reducedMotion && "group-hover:scale-105"
            )}
          />

          <div className="pointer-events-none absolute inset-x-0 top-0 z-10 flex items-start justify-between p-2">
            {discountPercent > 0 ? (
              <DiscountBadge percent={discountPercent} />
            ) : (
              <span />
            )}
            <div
              className="flex items-center gap-1 rounded-lg bg-white/95 px-1.5 py-1 shadow-sm backdrop-blur-sm"
              aria-label={`امتیاز ${toPersianDigits(product.rating.toFixed(1))} از ۵`}
            >
              <Star className="size-3.5 shrink-0 fill-amber-400 text-amber-400" />
              <span className="text-xs font-semibold text-foreground">
                {toPersianDigits(product.rating.toFixed(1))}
              </span>
            </div>
          </div>

          <button
            onClick={handleFavorite}
            className={cn(
              "absolute bottom-2 left-2 z-10 flex size-8 items-center justify-center rounded-full bg-white/95 shadow-sm backdrop-blur-sm transition-all hover:scale-105",
              favorited && "text-red-500"
            )}
            aria-label={favorited ? "حذف از علاقه‌مندی‌ها" : "افزودن به علاقه‌مندی‌ها"}
          >
            <Heart className={cn("size-4", favorited && "fill-current")} />
          </button>
        </div>

        <div className={cn("flex flex-1 flex-col space-y-1.5", compact ? "p-3" : "p-4")}>
          <p className="truncate text-xs text-muted-foreground">{product.brand}</p>
          <h3
            className={cn(
              "line-clamp-2 flex-1 font-medium text-foreground leading-snug",
              compact ? "text-xs" : "text-sm"
            )}
          >
            {product.name}
          </h3>
          <span className={cn("font-bold text-primary", compact ? "text-sm" : "text-base")}>
            {formatPrice(finalPrice)}
          </span>
        </div>
      </Link>
    </motion.article>
  );
}
