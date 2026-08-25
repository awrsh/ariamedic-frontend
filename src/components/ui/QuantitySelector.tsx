"use client";

import { Minus, Plus } from "lucide-react";
import { Button } from "./Button";
import { cn } from "@/lib/utils";
import { toPersianDigits } from "@/lib/format";

interface QuantitySelectorProps {
  value: number;
  onChange: (value: number) => void;
  min?: number;
  max?: number;
  size?: "sm" | "md";
  className?: string;
}

export function QuantitySelector({
  value,
  onChange,
  min = 1,
  max = 99,
  size = "md",
  className,
}: QuantitySelectorProps) {
  const btnSize = size === "sm" ? "size-8" : "size-10";

  return (
    <div
      className={cn(
        "inline-flex items-center rounded-xl border border-border bg-background",
        className
      )}
      role="group"
      aria-label="انتخاب تعداد"
    >
      <Button
        variant="ghost"
        size="icon"
        className={cn(btnSize, "rounded-l-xl rounded-r-none")}
        onClick={() => onChange(Math.max(min, value - 1))}
        disabled={value <= min}
        aria-label="کاهش تعداد"
      >
        <Minus className="size-4" />
      </Button>
      <span
        className={cn(
          "min-w-10 text-center font-medium",
          size === "sm" ? "text-sm" : "text-base"
        )}
        aria-live="polite"
      >
        {toPersianDigits(value)}
      </span>
      <Button
        variant="ghost"
        size="icon"
        className={cn(btnSize, "rounded-l-none rounded-r-xl")}
        onClick={() => onChange(Math.min(max, value + 1))}
        disabled={value >= max}
        aria-label="افزایش تعداد"
      >
        <Plus className="size-4" />
      </Button>
    </div>
  );
}
