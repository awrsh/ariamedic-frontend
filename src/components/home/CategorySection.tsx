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
import { motion } from "framer-motion";
import { useReducedMotion } from "@/lib/hooks";
import { toPersianDigits } from "@/lib/format";
import { fetchCategories } from "@/lib/catalog";
import { useSiteSettings } from "@/context/SiteSettingsContext";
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

export function CategorySection({
  title = "دسته‌بندی‌ها",
  forceShow = false,
}: {
  title?: string;
  forceShow?: boolean;
}) {
  const reducedMotion = useReducedMotion();
  const { settings } = useSiteSettings();
  const [categories, setCategories] = useState<Category[]>([]);

  useEffect(() => {
    if (!forceShow && settings && !settings.sections.categories) return;
    void fetchCategories().then(setCategories).catch(() => setCategories([]));
  }, [settings, forceShow]);

  if (!forceShow && settings && !settings.sections.categories) return null;
  if (categories.length === 0) return null;

  return (
    <section className="overflow-hidden py-5 sm:py-7 md:py-10">
      <div className="container mx-auto min-w-0 px-4">
        <div className="mb-3 flex items-center justify-between sm:mb-4">
          <h2 className="text-base font-bold sm:text-lg md:text-2xl">{title}</h2>
          <Link href="/categories" className="shrink-0 text-xs text-primary hover:underline sm:text-sm">
            مشاهده همه
          </Link>
        </div>

        <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 sm:gap-3 md:grid-cols-5 md:gap-4">
          {categories.map((cat, i) => {
            const Icon = iconMap[cat.icon] ?? HeartPulse;
            return (
              <motion.div
                key={cat.id}
                initial={reducedMotion ? false : { opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.05 }}
                className="min-w-0"
              >
                <Link
                  href={`/shop?category=${cat.slug}`}
                  className="flex h-full flex-col items-center gap-1.5 rounded-xl border border-border/50 bg-card p-3 transition-all hover:border-primary/30 hover:shadow-md sm:gap-2 sm:rounded-2xl sm:p-4"
                >
                  <div className="flex size-10 items-center justify-center rounded-lg bg-primary/10 text-primary sm:size-12 sm:rounded-xl">
                    <Icon className="size-5 sm:size-6" />
                  </div>
                  <span className="line-clamp-2 text-center text-[11px] font-medium leading-tight sm:text-xs md:text-sm">
                    {cat.name}
                  </span>
                  <span className="text-[10px] text-muted-foreground">
                    {toPersianDigits(cat.productCount)} محصول
                  </span>
                </Link>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
