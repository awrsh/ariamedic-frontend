"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  HeartPulse,
  Droplets,
  Thermometer,
  Wind,
  Bone,
  Activity,
  Users,
  Baby,
  Bandage,
  Home,
  type LucideIcon,
} from "lucide-react";
import { toPersianDigits } from "@/lib/format";
import { Breadcrumb } from "@/components/ui/Breadcrumb";
import { fetchCategories } from "@/lib/catalog";
import type { Category } from "@/types";

const iconMap: Record<string, LucideIcon> = {
  HeartPulse,
  Droplets,
  Thermometer,
  Wind,
  Bone,
  Activity,
  Users,
  Baby,
  Bandage,
  Home,
};

export default function CategoriesPage() {
  const [categories, setCategories] = useState<Category[]>([]);

  useEffect(() => {
    void fetchCategories().then(setCategories).catch(() => setCategories([]));
  }, []);

  return (
    <div className="container mx-auto px-4 py-6 md:py-10">
      <Breadcrumb
        items={[{ label: "خانه", href: "/" }, { label: "دسته‌بندی‌ها" }]}
        className="mb-4"
      />
      <h1 className="mb-2 text-xl font-bold md:text-2xl">دسته‌بندی‌ها</h1>
      <p className="mb-8 text-sm text-muted-foreground">
        {toPersianDigits(categories.length)} دسته‌بندی تخصصی
      </p>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:gap-4 lg:grid-cols-4">
        {categories.map((cat) => {
          const Icon = iconMap[cat.icon] ?? HeartPulse;
          return (
            <Link
              key={cat.id}
              href={`/shop?category=${cat.slug}`}
              className="group flex flex-col items-center rounded-2xl border border-border/50 bg-card p-5 transition-all hover:border-primary/30 hover:shadow-md md:p-6"
            >
              <div className="mb-3 flex size-14 items-center justify-center rounded-2xl bg-primary/10 text-primary transition-colors group-hover:bg-primary group-hover:text-white">
                <Icon className="size-7" />
              </div>
              <h2 className="mb-1 text-center text-sm font-semibold md:text-base">{cat.name}</h2>
              <p className="mb-2 text-center text-xs text-muted-foreground">{cat.description}</p>
              <span className="text-xs text-primary">
                {toPersianDigits(cat.productCount)} محصول
              </span>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
