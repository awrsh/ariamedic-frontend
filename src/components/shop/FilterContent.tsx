"use client";

import type { Brand, Category, ProductFilters } from "@/types";
import { Button } from "@/components/ui/Button";
import { cn } from "@/lib/utils";
import { formatPrice } from "@/lib/format";
import { toPersianDigits } from "@/lib/format";

interface FilterContentProps {
  filters: ProductFilters;
  onChange: (filters: ProductFilters) => void;
  maxProductPrice: number;
  categories: Category[];
  brands: Brand[];
}

export function FilterContent({
  filters,
  onChange,
  maxProductPrice,
  categories,
  brands,
}: FilterContentProps) {
  const toggleBrand = (slug: string) => {
    const next = filters.brands.includes(slug)
      ? filters.brands.filter((b) => b !== slug)
      : [...filters.brands, slug];
    onChange({ ...filters, brands: next });
  };

  const toggleCategory = (slug: string) => {
    const cats = filters.categories.includes(slug)
      ? filters.categories.filter((c) => c !== slug)
      : [...filters.categories, slug];
    onChange({ ...filters, categories: cats });
  };

  return (
    <div className="space-y-6">
      <div>
        <h3 className="mb-3 text-sm font-semibold">دسته‌بندی</h3>
        <div className="space-y-2">
          {categories.map((cat) => (
            <label key={cat.id} className="flex cursor-pointer items-center gap-2 text-sm">
              <input
                type="checkbox"
                checked={filters.categories.includes(cat.slug)}
                onChange={() => toggleCategory(cat.slug)}
                className="size-4 rounded border-border accent-primary"
              />
              {cat.name}
            </label>
          ))}
        </div>
      </div>

      <div>
        <h3 className="mb-3 text-sm font-semibold">برند</h3>
        <div className="max-h-48 space-y-2 overflow-y-auto">
          {brands.map((brand) => (
            <label key={brand.id} className="flex cursor-pointer items-center gap-2 text-sm">
              <input
                type="checkbox"
                checked={filters.brands.includes(brand.slug)}
                onChange={() => toggleBrand(brand.slug)}
                className="size-4 rounded border-border accent-primary"
              />
              {brand.name}
            </label>
          ))}
        </div>
      </div>

      <div>
        <h3 className="mb-3 text-sm font-semibold">محدوده قیمت</h3>
        <div className="space-y-3">
          <input
            type="range"
            min={0}
            max={maxProductPrice}
            step={100000}
            value={filters.maxPrice}
            onChange={(e) => onChange({ ...filters, maxPrice: Number(e.target.value) })}
            className="w-full accent-primary"
          />
          <div className="flex justify-between text-xs text-muted-foreground">
            <span>{formatPrice(filters.minPrice)}</span>
            <span>{formatPrice(filters.maxPrice)}</span>
          </div>
        </div>
      </div>

      <div>
        <h3 className="mb-3 text-sm font-semibold">امتیاز</h3>
        <div className="flex flex-wrap gap-2">
          {[4, 3, 2].map((rating) => (
            <button
              key={rating}
              type="button"
              onClick={() => onChange({ ...filters, minRating: rating })}
              className={cn(
                "rounded-lg border px-3 py-1.5 text-xs transition-colors",
                filters.minRating === rating
                  ? "border-primary bg-primary/10 text-primary"
                  : "border-border hover:bg-muted"
              )}
            >
              {toPersianDigits(rating)} ستاره به بالا
            </button>
          ))}
        </div>
      </div>

      <div>
        <label className="flex cursor-pointer items-center gap-2 text-sm">
          <input
            type="checkbox"
            checked={filters.inStock}
            onChange={(e) => onChange({ ...filters, inStock: e.target.checked })}
            className="size-4 rounded border-border accent-primary"
          />
          فقط کالاهای موجود
        </label>
      </div>

      <Button
        variant="outline"
        className="w-full"
        onClick={() =>
          onChange({
            brands: [],
            categories: [],
            minPrice: 0,
            maxPrice: maxProductPrice,
            inStock: false,
            minRating: 0,
            tags: [],
          })
        }
      >
        پاک کردن فیلترها
      </Button>
    </div>
  );
}
