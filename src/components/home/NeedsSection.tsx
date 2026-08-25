"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { Users, Home, Droplets, Wind, type LucideIcon } from "lucide-react";
import { motion } from "framer-motion";
import { useReducedMotion } from "@/lib/hooks";
import { cn } from "@/lib/utils";
import { fetchProductBySlug } from "@/lib/catalog";
import { useSiteSettings } from "@/context/SiteSettingsContext";
import type { Product } from "@/types";

const iconMap: Record<string, LucideIcon> = {
  Users,
  Home,
  Droplets,
  Wind,
};

export function NeedsSection({ forceShow = false }: { forceShow?: boolean }) {
  const reducedMotion = useReducedMotion();
  const { settings } = useSiteSettings();
  const [resolved, setResolved] = useState<
    Array<{
      id: string;
      title: string;
      description: string;
      icon: string;
      color: string;
      products: Product[];
    }>
  >([]);

  useEffect(() => {
    if (!settings || (!forceShow && !settings.sections.needs)) {
      setResolved([]);
      return;
    }
    let cancelled = false;
    void Promise.all(
      settings.needCategories.map(async (need) => {
        const products = (
          await Promise.all(
            need.products.slice(0, 3).map((slug) => fetchProductBySlug(slug).catch(() => null))
          )
        ).filter(Boolean) as Product[];
        return { ...need, products };
      })
    ).then((items) => {
      if (!cancelled) setResolved(items);
    });
    return () => {
      cancelled = true;
    };
  }, [settings, forceShow]);

  if (!forceShow && settings && !settings.sections.needs) return null;
  if (resolved.length === 0) return null;

  return (
    <section className="bg-muted/30 py-5 sm:py-7 md:py-10">
      <div className="container mx-auto px-4">
        <div className="mb-4 text-center sm:mb-6">
          <h2 className="text-lg font-bold md:text-2xl">محصول مورد نیازتان را پیدا کنید</h2>
          <p className="mt-2 text-sm text-muted-foreground">
            بر اساس نیاز خود، بهترین محصولات را انتخاب کنید
          </p>
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          {resolved.map((need, i) => {
            const Icon = iconMap[need.icon] ?? Users;
            return (
              <motion.div
                key={need.id}
                initial={reducedMotion ? false : { opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
                className={cn(
                  "overflow-hidden rounded-2xl border border-border/50 bg-gradient-to-bl p-5 md:p-6",
                  need.color
                )}
              >
                <div className="mb-4 flex items-start gap-3">
                  <div className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
                    <Icon className="size-5" />
                  </div>
                  <div>
                    <h3 className="font-semibold">{need.title}</h3>
                    <p className="text-xs text-muted-foreground">{need.description}</p>
                  </div>
                </div>

                <div className="flex gap-2">
                  {need.products.map((product) => (
                    <Link
                      key={product.id}
                      href={`/product/${product.slug}`}
                      className="group flex-1 overflow-hidden rounded-xl border border-border/50 bg-background transition-shadow hover:shadow-md"
                    >
                      <div className="relative aspect-square">
                        <Image
                          src={product.images[0]}
                          alt={product.name}
                          fill
                          className="object-cover transition-transform group-hover:scale-105"
                        />
                      </div>
                      <p className="line-clamp-2 p-2 text-[10px] font-medium md:text-xs">
                        {product.name}
                      </p>
                    </Link>
                  ))}
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
