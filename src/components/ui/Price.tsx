import { cn } from "@/lib/utils";
import { formatPrice } from "@/lib/format";
import { toPersianDigits } from "@/lib/format";

interface PriceProps {
  price: number;
  discountPrice?: number;
  size?: "sm" | "md" | "lg";
  className?: string;
}

export function Price({ price, discountPrice, size = "md", className }: PriceProps) {
  const finalPrice = discountPrice ?? price;
  const hasDiscount = discountPrice && discountPrice < price;

  const sizes = {
    sm: { current: "text-sm", old: "text-xs" },
    md: { current: "text-base", old: "text-sm" },
    lg: { current: "text-xl font-bold", old: "text-base" },
  };

  return (
    <div className={cn("flex flex-wrap items-center gap-2", className)}>
      <span className={cn("font-bold text-primary", sizes[size].current)}>
        {formatPrice(finalPrice)}
      </span>
      {hasDiscount && (
        <span className={cn("text-muted-foreground line-through", sizes[size].old)}>
          {formatPrice(price)}
        </span>
      )}
    </div>
  );
}

interface DiscountBadgeProps {
  percent: number;
  className?: string;
}

export function DiscountBadge({ percent, className }: DiscountBadgeProps) {
  if (percent <= 0) return null;
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-lg bg-red-500 px-2 py-0.5 text-xs font-bold text-white",
        className
      )}
    >
      {toPersianDigits(percent)}٪
    </span>
  );
}
