"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowLeft, Clock } from "lucide-react";
import { ProductSlider } from "@/components/product/ProductSlider";
import { Button } from "@/components/ui/Button";
import { toPersianDigits } from "@/lib/format";
import { fetchProducts } from "@/lib/catalog";
import { useSiteSettings } from "@/context/SiteSettingsContext";
import type { Product } from "@/types";

function Countdown({ endDate }: { endDate: string }) {
  const [timeLeft, setTimeLeft] = useState({ hours: 0, minutes: 0, seconds: 0 });

  useEffect(() => {
    const calculate = () => {
      const diff = new Date(endDate).getTime() - Date.now();
      if (diff <= 0) return { hours: 0, minutes: 0, seconds: 0 };
      return {
        hours: Math.floor(diff / (1000 * 60 * 60)),
        minutes: Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60)),
        seconds: Math.floor((diff % (1000 * 60)) / 1000),
      };
    };
    setTimeLeft(calculate());
    const timer = setInterval(() => setTimeLeft(calculate()), 1000);
    return () => clearInterval(timer);
  }, [endDate]);

  const pad = (n: number) => toPersianDigits(String(n).padStart(2, "0"));

  return (
    <div className="flex items-center gap-2 text-sm">
      <Clock className="size-4 shrink-0 text-red-500" />
      <div className="flex items-center gap-1 font-semibold tabular-nums tracking-wide text-red-600">
        <span className="min-w-[2.25rem] rounded-lg bg-red-50 px-2 py-1 text-center">
          {pad(timeLeft.hours)}
        </span>
        <span className="opacity-70">:</span>
        <span className="min-w-[2.25rem] rounded-lg bg-red-50 px-2 py-1 text-center">
          {pad(timeLeft.minutes)}
        </span>
        <span className="opacity-70">:</span>
        <span className="min-w-[2.25rem] rounded-lg bg-red-50 px-2 py-1 text-center">
          {pad(timeLeft.seconds)}
        </span>
      </div>
    </div>
  );
}

export function SpecialOffersSection() {
  const { settings } = useSiteSettings();
  const [products, setProducts] = useState<Product[]>([]);

  useEffect(() => {
    if (settings && !settings.sections.specialOffers) return;
    void fetchProducts({ specialOffer: true, limit: 12, sort: "popular" })
      .then((res) => setProducts(res.data))
      .catch(() => setProducts([]));
  }, [settings]);

  if (settings && !settings.sections.specialOffers) return null;
  if (products.length === 0) return null;

  const endDate =
    products[0]?.offerEndsAt ?? new Date(Date.now() + 86400000).toISOString();

  return (
    <section className="overflow-hidden py-5 sm:py-7 md:py-10">
      <div className="container mx-auto min-w-0 px-4">
        <div className="mb-3 flex flex-col gap-2 sm:mb-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="min-w-0">
            <h2 className="text-base font-bold sm:text-lg md:text-2xl">پیشنهادهای ویژه</h2>
            <p className="mt-1 text-xs text-muted-foreground sm:text-sm">تخفیف‌های محدود زمانی</p>
          </div>
          <Countdown endDate={endDate} />
        </div>

        <ProductSlider products={products} compact />

        <div className="mt-6 text-center">
          <Button asChild variant="outline">
            <Link href="/shop?offers=true">
              مشاهده همه پیشنهادها
              <ArrowLeft className="size-4" />
            </Link>
          </Button>
        </div>
      </div>
    </section>
  );
}
