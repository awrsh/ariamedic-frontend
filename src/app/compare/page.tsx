"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { GitCompare, X } from "lucide-react";
import { useCompare } from "@/context/CompareContext";
import { EmptyState } from "@/components/ui/EmptyState";
import { Button } from "@/components/ui/Button";
import { Breadcrumb } from "@/components/ui/Breadcrumb";
import { Rating } from "@/components/ui/Rating";
import { Price } from "@/components/ui/Price";
import { Badge } from "@/components/ui/Badge";
import { ProductGridSkeleton } from "@/components/ui/Skeleton";
import { fetchProductsByIds } from "@/lib/catalog";
import type { Product } from "@/types";

export default function ComparePage() {
  const { compareList, removeFromCompare, clearCompare } = useCompare();
  const [compareProducts, setCompareProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    void fetchProductsByIds(compareList)
      .then((items) => {
        if (!cancelled) setCompareProducts(items);
      })
      .catch(() => {
        if (!cancelled) setCompareProducts([]);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [compareList]);

  if (loading) {
    return (
      <div className="container mx-auto px-4 py-10">
        <ProductGridSkeleton count={2} />
      </div>
    );
  }

  if (compareProducts.length === 0) {
    return (
      <div className="container mx-auto px-4 py-10">
        <EmptyState
          icon={<GitCompare className="size-10" />}
          title="لیست مقایسه خالی است"
          description="حداکثر ۲ محصول را برای مقایسه انتخاب کنید."
          actionLabel="مشاهده محصولات"
          actionHref="/shop"
        />
      </div>
    );
  }

  const allSpecs = Array.from(
    new Set(compareProducts.flatMap((p) => p.specifications.map((s) => s.label)))
  );

  return (
    <div className="container mx-auto px-4 py-6 md:py-10">
      <Breadcrumb
        items={[{ label: "خانه", href: "/" }, { label: "مقایسه محصولات" }]}
        className="mb-4"
      />
      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-xl font-bold md:text-2xl">مقایسه محصولات</h1>
        <Button variant="outline" size="sm" onClick={clearCompare}>
          پاک کردن همه
        </Button>
      </div>

      <div className="space-y-4 md:hidden">
        {compareProducts.map((product) => (
          <div key={product.id} className="rounded-2xl border border-border/50 bg-card p-4">
            <div className="mb-3 flex items-start gap-3">
              <div className="relative size-16 shrink-0 overflow-hidden rounded-xl">
                <Image src={product.images[0]} alt={product.name} fill className="object-cover" />
              </div>
              <div className="min-w-0 flex-1">
                <h3 className="text-sm font-medium">{product.name}</h3>
                <p className="text-xs text-muted-foreground">{product.brand}</p>
                <Rating rating={product.rating} size="sm" showCount={false} />
                <Price price={product.price} discountPrice={product.discountPrice} size="sm" />
              </div>
              <button type="button" onClick={() => removeFromCompare(product.id)} aria-label="حذف">
                <X className="size-4 text-muted-foreground" />
              </button>
            </div>
            <div className="space-y-2 border-t border-border pt-3">
              {product.specifications.map((spec) => (
                <div key={spec.label} className="flex justify-between text-xs">
                  <span className="text-muted-foreground">{spec.label}</span>
                  <span className="font-medium">{spec.value}</span>
                </div>
              ))}
            </div>
            <Button asChild size="sm" className="mt-3 w-full">
              <Link href={`/product/${product.slug}`}>مشاهده محصول</Link>
            </Button>
          </div>
        ))}
      </div>

      <div className="hidden overflow-x-auto md:block">
        <table className="w-full min-w-[600px] border-collapse">
          <thead>
            <tr>
              <th className="border border-border/50 bg-muted/50 p-4 text-right text-sm font-semibold">
                ویژگی
              </th>
              {compareProducts.map((product) => (
                <th key={product.id} className="border border-border/50 bg-muted/50 p-4 text-center">
                  <div className="relative mx-auto mb-2 size-24 overflow-hidden rounded-xl">
                    <Image src={product.images[0]} alt={product.name} fill className="object-cover" />
                  </div>
                  <p className="text-sm font-medium">{product.name}</p>
                  <button
                    type="button"
                    onClick={() => removeFromCompare(product.id)}
                    className="mt-1 text-xs text-muted-foreground hover:text-destructive"
                  >
                    حذف
                  </button>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            <tr>
              <td className="border border-border/50 p-3 text-sm text-muted-foreground">برند</td>
              {compareProducts.map((p) => (
                <td key={p.id} className="border border-border/50 p-3 text-center text-sm">
                  {p.brand}
                </td>
              ))}
            </tr>
            <tr>
              <td className="border border-border/50 p-3 text-sm text-muted-foreground">امتیاز</td>
              {compareProducts.map((p) => (
                <td key={p.id} className="border border-border/50 p-3 text-center">
                  <Rating rating={p.rating} size="sm" showCount={false} className="justify-center" />
                </td>
              ))}
            </tr>
            <tr>
              <td className="border border-border/50 p-3 text-sm text-muted-foreground">قیمت</td>
              {compareProducts.map((p) => (
                <td key={p.id} className="border border-border/50 p-3 text-center">
                  <Price
                    price={p.price}
                    discountPrice={p.discountPrice}
                    size="sm"
                    className="justify-center"
                  />
                </td>
              ))}
            </tr>
            <tr>
              <td className="border border-border/50 p-3 text-sm text-muted-foreground">موجودی</td>
              {compareProducts.map((p) => (
                <td key={p.id} className="border border-border/50 p-3 text-center">
                  {p.stock > 0 ? (
                    <Badge variant="success">موجود</Badge>
                  ) : (
                    <Badge variant="secondary">ناموجود</Badge>
                  )}
                </td>
              ))}
            </tr>
            {allSpecs.map((label) => (
              <tr key={label}>
                <td className="border border-border/50 p-3 text-sm text-muted-foreground">{label}</td>
                {compareProducts.map((p) => {
                  const spec = p.specifications.find((s) => s.label === label);
                  return (
                    <td key={p.id} className="border border-border/50 p-3 text-center text-sm">
                      {spec?.value ?? "—"}
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
