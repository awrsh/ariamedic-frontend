"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { ProductSlider } from "@/components/product/ProductSlider";
import { fetchProducts } from "@/lib/catalog";
import { useSiteSettings } from "@/context/SiteSettingsContext";
import type { Product } from "@/types";

export function BestSellersSection() {
  const { settings } = useSiteSettings();
  const [products, setProducts] = useState<Product[]>([]);

  useEffect(() => {
    if (settings && !settings.sections.bestSellers) return;
    void fetchProducts({ bestSeller: true, limit: 12, sort: "popular" })
      .then((res) => setProducts(res.data))
      .catch(() => setProducts([]));
  }, [settings]);

  if (settings && !settings.sections.bestSellers) return null;
  if (products.length === 0) return null;

  return (
    <section className="overflow-hidden bg-muted/30 py-5 sm:py-7 md:py-10">
      <div className="container mx-auto min-w-0 px-4">
        <div className="mb-3 flex flex-col gap-2 sm:mb-4 sm:flex-row sm:items-end sm:justify-between">
          <div className="min-w-0">
            <h2 className="text-base font-bold sm:text-lg md:text-2xl">پرفروش‌ترین محصولات</h2>
            <p className="mt-1 text-xs text-muted-foreground sm:text-sm">محبوب‌ترین انتخاب مشتریان</p>
          </div>
          <Link
            href="/shop?sort=popular"
            className="flex shrink-0 items-center gap-1 text-xs text-primary hover:underline sm:text-sm"
          >
            مشاهده همه
            <ArrowLeft className="size-4" />
          </Link>
        </div>
        <ProductSlider products={products} compact />
      </div>
    </section>
  );
}
