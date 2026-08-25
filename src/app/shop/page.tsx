"use client";

import { useEffect, useState, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { ArrowUpDown, PackageSearch } from "lucide-react";
import { ProductGrid } from "@/components/product/ProductGrid";
import { ProductGridSkeleton } from "@/components/ui/Skeleton";
import { Breadcrumb } from "@/components/ui/Breadcrumb";
import { Button } from "@/components/ui/Button";
import { BottomSheet } from "@/components/ui/Modal";
import { EmptyState } from "@/components/ui/EmptyState";
import { FilterContent } from "@/components/shop/FilterContent";
import { FilterDrawer } from "@/components/shop/FilterDrawer";
import { SearchableSelect } from "@/components/ui/select";
import { toPersianDigits } from "@/lib/format";
import { fetchBrands, fetchCategories, fetchProducts } from "@/lib/catalog";
import type { Brand, Category, Product, ProductFilters, SortOption } from "@/types";

const sortOptions: { value: SortOption; label: string }[] = [
  { value: "popular", label: "محبوب‌ترین" },
  { value: "newest", label: "جدیدترین" },
  { value: "price-asc", label: "ارزان‌ترین" },
  { value: "price-desc", label: "گران‌ترین" },
  { value: "rating", label: "بیشترین امتیاز" },
];

const DEFAULT_MAX = 999_999_999_999;

function ShopContent() {
  const searchParams = useSearchParams();
  const categoryParam = searchParams.get("category");
  const brandParam = searchParams.get("brand");
  const offersParam = searchParams.get("offers");
  const sortParam = (searchParams.get("sort") as SortOption) || "popular";

  const [categories, setCategories] = useState<Category[]>([]);
  const [brands, setBrands] = useState<Brand[]>([]);
  const [items, setItems] = useState<Product[]>([]);
  const [total, setTotal] = useState(0);
  const [maxPrice, setMaxPrice] = useState(50_000_000);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState<ProductFilters>({
    brands: brandParam ? [brandParam] : [],
    categories: categoryParam ? [categoryParam] : [],
    minPrice: 0,
    maxPrice: DEFAULT_MAX,
    inStock: false,
    minRating: 0,
    tags: [],
  });
  const [sort, setSort] = useState<SortOption>(sortParam);
  const [filterOpen, setFilterOpen] = useState(false);
  const [sortOpen, setSortOpen] = useState(false);

  useEffect(() => {
    void Promise.all([fetchCategories(), fetchBrands()]).then(([cats, brandList]) => {
      setCategories(cats);
      setBrands(brandList);
    });
  }, []);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    void fetchProducts({
      categories: filters.categories.join(",") || undefined,
      brands: filters.brands.join(",") || undefined,
      minPrice: filters.minPrice || undefined,
      maxPrice: filters.maxPrice < DEFAULT_MAX ? filters.maxPrice : undefined,
      inStock: filters.inStock || undefined,
      minRating: filters.minRating || undefined,
      specialOffer: offersParam === "true" || undefined,
      sort,
      page: 1,
      limit: 100,
    })
      .then((res) => {
        if (cancelled) return;
        setItems(res.data);
        setTotal(res.meta.total);
        if (res.data.length > 0) {
          const peak = Math.max(...res.data.map((p) => p.price), 50_000_000);
          setMaxPrice((prev) => Math.max(prev, peak));
        }
      })
      .catch(() => {
        if (!cancelled) {
          setItems([]);
          setTotal(0);
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [filters, sort, offersParam]);

  const category = categoryParam
    ? categories.find((c) => c.slug === categoryParam)
    : null;
  const pageTitle =
    offersParam === "true" ? "پیشنهادهای ویژه" : category?.name ?? "فروشگاه";

  return (
    <div className="container mx-auto px-4 py-6 md:py-10">
      <Breadcrumb
        items={[
          { label: "خانه", href: "/" },
          { label: "فروشگاه", href: "/shop" },
          ...(category ? [{ label: category.name }] : []),
        ]}
        className="mb-4"
      />

      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-xl font-bold md:text-2xl">{pageTitle}</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            {toPersianDigits(total)} محصول
          </p>
        </div>
        <div className="flex items-center gap-2">
          <FilterDrawer
            open={filterOpen}
            onOpenChange={setFilterOpen}
            filters={{
              ...filters,
              maxPrice: Math.min(filters.maxPrice, maxPrice),
            }}
            onChange={setFilters}
            maxProductPrice={maxPrice}
            onOpen={() => setFilterOpen(true)}
            categories={categories}
            brands={brands}
          />
          <Button variant="outline" size="sm" onClick={() => setSortOpen(true)} className="md:hidden">
            <ArrowUpDown className="size-4" />
            مرتب‌سازی
          </Button>
          <SearchableSelect
            value={sort}
            onValueChange={(value) => setSort(value as SortOption)}
            options={sortOptions}
            searchable={false}
            className="hidden w-44 rounded-xl md:flex"
          />
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-[260px_1fr]">
        <aside className="hidden lg:block">
          <div className="sticky top-24 rounded-2xl border border-border/50 bg-card p-5">
            <h2 className="mb-4 font-semibold">فیلترها</h2>
            <FilterContent
              filters={{
                ...filters,
                maxPrice: Math.min(filters.maxPrice, maxPrice),
              }}
              onChange={setFilters}
              maxProductPrice={maxPrice}
              categories={categories}
              brands={brands}
            />
          </div>
        </aside>

        <div>
          {loading ? (
            <ProductGridSkeleton count={8} />
          ) : items.length > 0 ? (
            <ProductGrid products={items} />
          ) : (
            <EmptyState
              icon={<PackageSearch className="size-10" />}
              title="محصولی یافت نشد"
              description="با فیلترهای دیگری جستجو کنید یا فیلترها را پاک کنید."
              actionLabel="پاک کردن فیلترها"
              onAction={() =>
                setFilters({
                  brands: [],
                  categories: [],
                  minPrice: 0,
                  maxPrice: DEFAULT_MAX,
                  inStock: false,
                  minRating: 0,
                  tags: [],
                })
              }
            />
          )}
        </div>
      </div>

      <BottomSheet open={sortOpen} onOpenChange={setSortOpen} title="مرتب‌سازی">
        <div className="space-y-1">
          {sortOptions.map((opt) => (
            <button
              key={opt.value}
              type="button"
              onClick={() => {
                setSort(opt.value);
                setSortOpen(false);
              }}
              className={`w-full rounded-xl px-4 py-3 text-right text-sm transition-colors ${
                sort === opt.value ? "bg-primary/10 font-medium text-primary" : "hover:bg-muted"
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </BottomSheet>
    </div>
  );
}

export default function ShopPage() {
  return (
    <Suspense
      fallback={
        <div className="container mx-auto px-4 py-10">
          <ProductGridSkeleton count={8} />
        </div>
      }
    >
      <ShopContent />
    </Suspense>
  );
}
