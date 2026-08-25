"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import {
  Stethoscope,
  ShieldCheck,
  Truck,
  ArrowUpLeft,
} from "lucide-react";
import { toPersianDigits, formatPrice } from "@/lib/format";
import {
  fetchProducts,
  resolveMediaUrl,
  type BentoTile,
} from "@/lib/catalog";
import type { Product } from "@/types";

const defaultTiles: BentoTile[] = [
  {
    id: "1",
    image: "/banners/hero-cushion.webp",
    title: "بالش نشیمن ارگونومیک",
    subtitle: "آرامش در هر نشست",
    href: "/shop?category=home-medical",
  },
  {
    id: "2",
    image: "/banners/knee-brace.webp",
    title: "زانوبند طبی",
    subtitle: "حمایت حرفه‌ای",
    href: "/shop?category=orthopedic",
  },
  {
    id: "3",
    image: "/banners/massager.webp",
    title: "ماساژور برقی",
    subtitle: "رفع خستگی عضلات",
    href: "/shop?category=rehabilitation",
  },
  {
    id: "4",
    image: "/banners/heating-belt.webp",
    title: "کمربند گرمایشی",
    subtitle: "تسکین درد قاعدگی",
    href: "/shop?category=rehabilitation",
  },
];

export function FeatureBento({
  tiles,
  forceShow = false,
}: {
  tiles?: BentoTile[];
  forceShow?: boolean;
}) {
  const [productCount, setProductCount] = useState(0);
  const [featuredProduct, setFeaturedProduct] = useState<Product | null>(null);
  const bannerProducts = tiles?.length ? tiles : defaultTiles;
  const heroBanner = bannerProducts[0];

  useEffect(() => {
    void fetchProducts({ limit: 1, sort: "popular" }).then((res) => {
      setProductCount(res.meta.total);
    });
    void fetchProducts({ bestSeller: true, limit: 8, sort: "popular" }).then(
      (res) => {
        setFeaturedProduct(
          res.data.find((p) => p.discountPrice) ?? res.data[0] ?? null
        );
      }
    );
  }, []);

  if (!forceShow && !heroBanner) return null;
  if (!heroBanner) return null;

  return (
    <section className="overflow-hidden bg-background py-5 sm:py-7 md:py-10">
      <div className="container mx-auto min-w-0 px-4">
        <div className="grid auto-rows-auto grid-cols-1 gap-3 sm:gap-4 md:auto-rows-[260px] md:grid-cols-3 lg:auto-rows-[280px]">
          <Link
            href={heroBanner.href}
            className="group relative flex min-h-[240px] flex-col justify-end overflow-hidden rounded-2xl bg-gradient-to-br from-primary/80 via-primary to-teal-600 p-5 text-white sm:min-h-[280px] sm:rounded-3xl sm:p-8 md:col-span-2 md:row-span-2 md:p-10"
          >
            <Image
              src={resolveMediaUrl(heroBanner.image)}
              alt={heroBanner.title}
              fill
              className="object-cover opacity-50 transition-transform duration-700 group-hover:scale-105"
              sizes="(max-width: 768px) 100vw, 66vw"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/30 to-transparent" />

            <div className="relative z-10 space-y-2 sm:space-y-3">
              <div className="inline-flex items-center gap-2 rounded-full bg-white/20 px-3 py-1 text-xs font-medium backdrop-blur-sm sm:text-sm">
                <span className="size-2 animate-pulse rounded-full bg-emerald-400" />
                پیشنهاد ویژه
              </div>
              <h3 className="text-xl font-bold tracking-tight sm:text-2xl md:text-4xl lg:text-5xl">
                {heroBanner.title}
              </h3>
              <p className="max-w-md text-sm text-white/90 sm:text-base md:text-lg">
                {heroBanner.subtitle} — تجهیزات پزشکی اصل با ضمانت اصالت
              </p>
              {featuredProduct && (
                <div className="hidden max-w-full items-center gap-3 rounded-2xl bg-white/15 px-3 py-2 backdrop-blur-sm sm:inline-flex sm:px-4">
                  <div className="relative size-10 shrink-0 overflow-hidden rounded-xl sm:size-12">
                    <Image
                      src={featuredProduct.images[0]}
                      alt={featuredProduct.name}
                      fill
                      className="object-cover"
                      sizes="48px"
                    />
                  </div>
                  <div className="min-w-0">
                    <p className="truncate text-xs font-medium sm:text-sm">
                      {featuredProduct.name.slice(0, 35)}…
                    </p>
                    <p className="text-xs font-bold sm:text-sm">
                      {formatPrice(
                        featuredProduct.discountPrice ?? featuredProduct.price
                      )}
                    </p>
                  </div>
                </div>
              )}
            </div>
          </Link>

          <div className="relative flex min-h-[140px] flex-col justify-between overflow-hidden rounded-2xl bg-gradient-to-br from-teal-400 to-primary p-5 sm:rounded-3xl sm:p-8">
            <div className="relative z-10">
              <div className="mb-3 flex size-11 items-center justify-center rounded-xl bg-primary/80 text-white sm:mb-4 sm:size-14 sm:rounded-2xl">
                <Stethoscope className="size-5 sm:size-6" />
              </div>
              <h4 className="mb-1 text-3xl font-black text-white sm:text-4xl">
                {toPersianDigits(productCount)}+
              </h4>
              <p className="text-sm font-medium text-white/90">محصول پزشکی</p>
            </div>
          </div>

          {bannerProducts[1] ? (
            <Link
              href={bannerProducts[1].href}
              className="group relative flex min-h-[140px] flex-col justify-end overflow-hidden rounded-2xl border border-border p-5 sm:rounded-3xl sm:p-8"
            >
              <Image
                src={resolveMediaUrl(bannerProducts[1].image)}
                alt={bannerProducts[1].title}
                fill
                className="object-cover transition-transform duration-500 group-hover:scale-105"
                sizes="(max-width: 768px) 100vw, 33vw"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/70 to-transparent" />
              <div className="relative z-10 space-y-1">
                <div className="flex size-10 items-center justify-center rounded-lg bg-white/20 text-white sm:size-12">
                  <Truck className="size-5 sm:size-6" />
                </div>
                <h4 className="text-lg font-bold text-white sm:text-2xl">
                  {bannerProducts[1].title}
                </h4>
                <p className="text-xs text-white/80 sm:text-sm">
                  {bannerProducts[1].subtitle}
                </p>
              </div>
            </Link>
          ) : null}

          <Link
            href="/shop"
            className="group flex min-h-[120px] flex-col justify-between rounded-2xl bg-gradient-to-br from-neutral-950 to-neutral-800 p-5 text-white sm:min-h-[140px] sm:rounded-3xl sm:p-8"
          >
            <div className="flex items-start justify-between">
              <span className="rounded-full bg-white/20 px-2.5 py-1 text-[10px] font-bold backdrop-blur-sm sm:px-3 sm:py-1.5 sm:text-xs">
                همین حالا
              </span>
              <div className="flex size-9 items-center justify-center rounded-full bg-white/20 backdrop-blur-sm transition-all group-hover:rotate-45 sm:size-10">
                <ArrowUpLeft className="size-4 sm:size-5" />
              </div>
            </div>
            <h4 className="text-lg font-bold leading-tight sm:text-2xl">
              مشاهده محصولات
            </h4>
          </Link>

          {bannerProducts[2] ? (
            <Link
              href={bannerProducts[2].href}
              className="group relative flex min-h-[140px] flex-col justify-center overflow-hidden rounded-2xl p-5 text-white sm:rounded-3xl sm:p-8"
            >
              <Image
                src={resolveMediaUrl(bannerProducts[2].image)}
                alt={bannerProducts[2].title}
                fill
                className="object-cover transition-transform duration-500 group-hover:scale-105"
                sizes="(max-width: 768px) 100vw, 33vw"
              />
              <div className="absolute inset-0 bg-gradient-to-br from-primary/60 to-black/60" />
              <div className="relative z-10">
                <span className="text-lg font-black sm:text-2xl">
                  {bannerProducts[2].title}
                </span>
                <p className="mt-1 text-xs font-semibold text-white/80 sm:text-sm">
                  {bannerProducts[2].subtitle}
                </p>
              </div>
            </Link>
          ) : null}

          {bannerProducts[3] ? (
            <Link
              href={bannerProducts[3].href}
              className="group relative flex min-h-[140px] flex-col justify-center overflow-hidden rounded-2xl p-5 text-white sm:rounded-3xl sm:p-8"
            >
              <Image
                src={resolveMediaUrl(bannerProducts[3].image)}
                alt={bannerProducts[3].title}
                fill
                className="object-cover transition-transform duration-500 group-hover:scale-105"
                sizes="(max-width: 768px) 100vw, 33vw"
              />
              <div className="absolute inset-0 bg-gradient-to-br from-primary/70 to-teal-700/80" />
              <div className="relative z-10 flex items-center gap-3 sm:gap-4">
                <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-white/20 sm:size-12">
                  <ShieldCheck className="size-5 sm:size-6" />
                </div>
                <div className="min-w-0">
                  <span className="text-base font-black sm:text-xl">
                    {bannerProducts[3].title}
                  </span>
                  <p className="mt-0.5 text-xs font-semibold text-white/80 sm:text-sm">
                    {bannerProducts[3].subtitle}
                  </p>
                </div>
              </div>
            </Link>
          ) : null}
        </div>
      </div>
    </section>
  );
}

export default FeatureBento;
