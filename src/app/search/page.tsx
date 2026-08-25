"use client";

import { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { Search } from "lucide-react";
import { ProductSlider } from "@/components/product/ProductSlider";
import { ProductGridSkeleton } from "@/components/ui/Skeleton";
import { SearchBar } from "@/components/layout/SearchBar";
import { EmptyState } from "@/components/ui/EmptyState";
import { toPersianDigits } from "@/lib/format";
import { fetchProducts } from "@/lib/catalog";
import type { Product } from "@/types";

function SearchResults() {
  const searchParams = useSearchParams();
  const query = searchParams.get("q") ?? "";
  const [results, setResults] = useState<Product[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!query) {
      setResults([]);
      return;
    }
    let cancelled = false;
    setLoading(true);
    void fetchProducts({ q: query, limit: 48, sort: "popular" })
      .then((res) => {
        if (!cancelled) setResults(res.data);
      })
      .catch(() => {
        if (!cancelled) setResults([]);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [query]);

  return (
    <div className="container mx-auto px-4 py-6 md:py-10">
      <div className="mb-6 md:hidden">
        <SearchBar fullScreen autoFocus />
      </div>

      {query ? (
        <>
          <h1 className="mb-2 text-lg font-bold md:text-xl">
            نتایج جستجو برای «{query}»
          </h1>
          <p className="mb-6 text-sm text-muted-foreground">
            {loading ? "در حال جستجو..." : `${toPersianDigits(results.length)} نتیجه یافت شد`}
          </p>
          {loading ? (
            <ProductGridSkeleton count={6} />
          ) : results.length > 0 ? (
            <ProductSlider products={results} compact />
          ) : (
            <EmptyState
              icon={<Search className="size-10" />}
              title="نتیجه‌ای یافت نشد"
              description="عبارت جستجوی دیگری امتحان کنید یا از دسته‌بندی‌ها استفاده کنید."
              actionLabel="مشاهده فروشگاه"
              actionHref="/shop"
            />
          )}
        </>
      ) : (
        <div className="hidden md:block">
          <h1 className="mb-6 text-xl font-bold">جستجو</h1>
          <SearchBar autoFocus />
        </div>
      )}
    </div>
  );
}

export default function SearchPage() {
  return (
    <Suspense
      fallback={
        <div className="container mx-auto px-4 py-10">
          <ProductGridSkeleton count={6} />
        </div>
      }
    >
      <SearchResults />
    </Suspense>
  );
}
