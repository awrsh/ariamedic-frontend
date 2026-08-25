"use client";

import { useEffect, useState } from "react";
import { AccountLayout } from "@/components/account/AccountLayout";
import { useFavorites } from "@/context/FavoritesContext";
import { ProductGrid } from "@/components/product/ProductGrid";
import { EmptyState } from "@/components/ui/EmptyState";
import { ProductGridSkeleton } from "@/components/ui/Skeleton";
import { fetchProductsByIds } from "@/lib/catalog";
import type { Product } from "@/types";
import { Heart } from "lucide-react";

export default function FavoritesPage() {
  const { favorites } = useFavorites();
  const [favoriteProducts, setFavoriteProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    void fetchProductsByIds(favorites)
      .then((items) => {
        if (!cancelled) setFavoriteProducts(items);
      })
      .catch(() => {
        if (!cancelled) setFavoriteProducts([]);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [favorites]);

  return (
    <AccountLayout title="علاقه‌مندی‌ها">
      <div className="rounded-2xl border border-border/50 bg-card p-4 sm:p-5 md:p-6">
        <h2 className="mb-5 hidden text-lg font-bold lg:block">علاقه‌مندی‌ها</h2>
        {loading ? (
          <ProductGridSkeleton count={4} />
        ) : favoriteProducts.length > 0 ? (
          <ProductGrid products={favoriteProducts} />
        ) : (
          <EmptyState
            icon={<Heart className="size-10" />}
            title="لیست علاقه‌مندی خالی است"
            description="محصولات مورد علاقه خود را ذخیره کنید."
            actionLabel="مشاهده محصولات"
            actionHref="/shop"
          />
        )}
      </div>
    </AccountLayout>
  );
}
