"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowLeft, Clock } from "lucide-react";
import { ProductSlider } from "@/components/product/ProductSlider";
import { Button } from "@/components/ui/Button";
import { toPersianDigits } from "@/lib/format";
import {
  fetchProductBySlug,
  fetchProducts,
  type HomeSectionConfig,
} from "@/lib/catalog";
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

export function ProductsHomeSection({ section }: { section: HomeSectionConfig }) {
  const [products, setProducts] = useState<Product[]>([]);

  useEffect(() => {
    let cancelled = false;
    const load = async () => {
      try {
        if (section.source === "manual" && section.productSlugs?.length) {
          const items = (
            await Promise.all(
              section.productSlugs.map((slug) =>
                fetchProductBySlug(slug).catch(() => null)
              )
            )
          ).filter(Boolean) as Product[];
          if (!cancelled) setProducts(items);
          return;
        }

        const { data } = await fetchProducts({
          bestSeller: section.source === "bestSeller" ? true : undefined,
          specialOffer: section.source === "specialOffer" ? true : undefined,
          categories:
            section.source === "category" ? section.categorySlug : undefined,
          brands: section.source === "brand" ? section.brandSlug : undefined,
          limit: section.limit ?? 12,
          sort: "popular",
        });
        if (!cancelled) setProducts(data);
      } catch {
        if (!cancelled) setProducts([]);
      }
    };
    void load();
    return () => {
      cancelled = true;
    };
  }, [section]);

  if (products.length === 0) return null;

  const endDate =
    products[0]?.offerEndsAt ?? new Date(Date.now() + 86400000).toISOString();

  return (
    <section
      className={`overflow-hidden py-5 sm:py-7 md:py-10 ${
        section.source === "bestSeller" ? "bg-muted/30" : ""
      }`}
    >
      <div className="container mx-auto min-w-0 px-4">
        <div className="mb-3 flex flex-col gap-2 sm:mb-4 sm:flex-row sm:items-end sm:justify-between">
          <div className="min-w-0">
            <h2 className="text-base font-bold sm:text-lg md:text-2xl">
              {section.title || "محصولات"}
            </h2>
            {section.subtitle ? (
              <p className="mt-1 text-xs text-muted-foreground sm:text-sm">
                {section.subtitle}
              </p>
            ) : null}
          </div>
          {section.showCountdown ? (
            <Countdown endDate={endDate} />
          ) : section.href ? (
            <Link
              href={section.href}
              className="flex shrink-0 items-center gap-1 text-xs text-primary hover:underline sm:text-sm"
            >
              مشاهده همه
              <ArrowLeft className="size-4" />
            </Link>
          ) : null}
        </div>

        <ProductSlider products={products} compact />

        {section.showCountdown && section.href ? (
          <div className="mt-6 text-center">
            <Button asChild variant="outline">
              <Link href={section.href}>
                مشاهده همه
                <ArrowLeft className="size-4" />
              </Link>
            </Button>
          </div>
        ) : null}
      </div>
    </section>
  );
}
