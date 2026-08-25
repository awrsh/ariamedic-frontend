"use client";

import { SlidersHorizontal } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { BottomSheet } from "@/components/ui/Modal";
import { FilterContent } from "./FilterContent";
import type { Brand, Category, ProductFilters } from "@/types";

interface FilterDrawerProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  filters: ProductFilters;
  onChange: (filters: ProductFilters) => void;
  maxProductPrice: number;
  onOpen: () => void;
  categories: Category[];
  brands: Brand[];
}

export function FilterDrawer({
  open,
  onOpenChange,
  filters,
  onChange,
  maxProductPrice,
  onOpen,
  categories,
  brands,
}: FilterDrawerProps) {
  return (
    <>
      <Button variant="outline" size="sm" className="md:hidden" onClick={onOpen}>
        <SlidersHorizontal className="size-4" />
        فیلتر
      </Button>
      <BottomSheet open={open} onOpenChange={onOpenChange} title="فیلتر محصولات">
        <FilterContent
          filters={filters}
          onChange={onChange}
          maxProductPrice={maxProductPrice}
          categories={categories}
          brands={brands}
        />
      </BottomSheet>
    </>
  );
}
