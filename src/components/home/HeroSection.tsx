"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { Swiper, SwiperSlide } from "swiper/react";
import { Autoplay, Pagination, EffectFade } from "swiper/modules";
import type { Swiper as SwiperType } from "swiper";
import { ChevronLeft, ChevronRight, ArrowLeft } from "lucide-react";
import { useReducedMotion } from "@/lib/hooks";
import { Button } from "@/components/ui/Button";
import { cn } from "@/lib/utils";
import { useSiteSettings } from "@/context/SiteSettingsContext";

import "swiper/css";
import "swiper/css/pagination";
import "swiper/css/effect-fade";

export function HeroSection() {
  const { settings } = useSiteSettings();
  const reducedMotion = useReducedMotion();
  const swiperRef = useRef<SwiperType | null>(null);
  const [activeIndex, setActiveIndex] = useState(0);

  const heroBanners = settings?.heroBanners ?? [];
  if (heroBanners.length === 0) return null;

  return (
    <section className="relative w-full overflow-hidden bg-muted">
      <Swiper
        dir="rtl"
        modules={[Autoplay, Pagination, EffectFade]}
        effect="fade"
        fadeEffect={{ crossFade: true }}
        loop={heroBanners.length > 1}
        speed={600}
        autoplay={
          reducedMotion || heroBanners.length < 2
            ? false
            : { delay: 4000, disableOnInteraction: false, pauseOnMouseEnter: true }
        }
        pagination={{ clickable: true }}
        onSwiper={(swiper) => {
          swiperRef.current = swiper;
        }}
        onSlideChange={(swiper) => setActiveIndex(swiper.realIndex)}
        className="hero-full-swiper h-[220px] w-full sm:h-[320px] md:h-[420px] lg:h-[480px]"
      >
        {heroBanners.map((banner, index) => {
          const overlay = banner.overlay;
          const hasText = Boolean(
            overlay?.badge || overlay?.title || overlay?.description || overlay?.cta
          );
          const inner = (
            <>
              <Image
                src={banner.image}
                alt={banner.imageAlt}
                fill
                className="object-cover"
                priority={index === 0}
                sizes="100vw"
              />
              {hasText && (
                <div className="absolute inset-0 bg-gradient-to-t from-black/65 via-black/20 to-transparent" />
              )}
              {hasText && overlay && (
                <div className="absolute inset-x-0 bottom-0 z-10 p-4 sm:p-6 md:p-10">
                  <div className="container mx-auto max-w-3xl text-white">
                    {overlay.badge && (
                      <span className="mb-2 inline-block rounded-full bg-white/20 px-2.5 py-0.5 text-[10px] font-medium backdrop-blur-sm sm:text-xs">
                        {overlay.badge}
                      </span>
                    )}
                    {overlay.title && (
                      <h1 className="text-lg font-bold leading-snug sm:text-2xl md:text-4xl">
                        {overlay.title}
                      </h1>
                    )}
                    {overlay.description && (
                      <p className="mt-1 max-w-lg text-xs text-white/85 sm:mt-2 sm:text-sm md:text-base">
                        {overlay.description}
                      </p>
                    )}
                    {overlay.cta && (
                      <Button asChild size="sm" className="mt-3 sm:mt-4">
                        <Link href={overlay.cta.href}>
                          {overlay.cta.label}
                          <ArrowLeft className="size-4" />
                        </Link>
                      </Button>
                    )}
                  </div>
                </div>
              )}
            </>
          );

          return (
            <SwiperSlide key={banner.id}>
              {banner.href && !overlay?.cta ? (
                <Link href={banner.href} className="relative block h-full w-full">
                  {inner}
                </Link>
              ) : (
                <div className="relative h-full w-full">{inner}</div>
              )}
            </SwiperSlide>
          );
        })}
      </Swiper>

      {heroBanners.length > 1 && (
        <>
          <button
            type="button"
            aria-label="اسلاید قبلی"
            onClick={() => swiperRef.current?.slidePrev()}
            className="absolute top-1/2 right-2 z-10 hidden size-8 -translate-y-1/2 items-center justify-center rounded-full bg-white/80 text-foreground shadow-sm backdrop-blur-sm md:flex"
          >
            <ChevronRight className="size-4" />
          </button>
          <button
            type="button"
            aria-label="اسلاید بعدی"
            onClick={() => swiperRef.current?.slideNext()}
            className="absolute top-1/2 left-2 z-10 hidden size-8 -translate-y-1/2 items-center justify-center rounded-full bg-white/80 text-foreground shadow-sm backdrop-blur-sm md:flex"
          >
            <ChevronLeft className="size-4" />
          </button>
          <div className="pointer-events-none absolute inset-x-0 bottom-2 z-10 flex justify-center gap-1.5 md:hidden">
            {heroBanners.map((banner, i) => (
              <span
                key={banner.id}
                className={cn(
                  "h-1 rounded-full bg-white/70 transition-all",
                  i === activeIndex ? "w-5" : "w-1.5 opacity-50"
                )}
              />
            ))}
          </div>
        </>
      )}

      <style jsx global>{`
        .hero-full-swiper .swiper-pagination {
          bottom: 10px !important;
        }
        .hero-full-swiper .swiper-pagination-bullet {
          background: #fff;
          opacity: 0.45;
        }
        .hero-full-swiper .swiper-pagination-bullet-active {
          opacity: 1;
        }
        @media (max-width: 767px) {
          .hero-full-swiper .swiper-pagination {
            display: none;
          }
        }
      `}</style>
    </section>
  );
}
