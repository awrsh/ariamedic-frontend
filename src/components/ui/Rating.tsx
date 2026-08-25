import { Star } from "lucide-react";
import { cn } from "@/lib/utils";
import { toPersianDigits } from "@/lib/format";

interface RatingProps {
  rating: number;
  reviewsCount?: number;
  size?: "sm" | "md";
  showCount?: boolean;
  className?: string;
}

export function Rating({ rating, reviewsCount, size = "sm", showCount = true, className }: RatingProps) {
  const starSize = size === "sm" ? "size-3.5" : "size-4";

  return (
    <div className={cn("flex items-center gap-1.5", className)} aria-label={`امتیاز ${toPersianDigits(rating)} از ۵`}>
      <div className="flex items-center gap-0.5">
        {Array.from({ length: 5 }).map((_, i) => (
          <Star
            key={i}
            className={cn(
              starSize,
              i < Math.floor(rating)
                ? "fill-amber-400 text-amber-400"
                : i < rating
                  ? "fill-amber-200 text-amber-400"
                  : "fill-muted text-muted-foreground/30"
            )}
          />
        ))}
      </div>
      <span className={cn("font-medium text-foreground", size === "sm" ? "text-xs" : "text-sm")}>
        {toPersianDigits(rating.toFixed(1))}
      </span>
      {showCount && reviewsCount !== undefined && (
        <span className="text-muted-foreground text-xs">({toPersianDigits(reviewsCount)} نظر)</span>
      )}
    </div>
  );
}
