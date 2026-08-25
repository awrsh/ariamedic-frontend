"use client";

import { useRef } from "react";
import { Swiper, SwiperSlide } from "swiper/react";
import { FreeMode, Mousewheel } from "swiper/modules";
import type { Swiper as SwiperType } from "swiper";
import type { Product } from "@/types";
import { ProductCard } from "./ProductCard";
import { cn } from "@/lib/utils";
import { ChevronLeft, ChevronRight } from "lucide-react";

import "swiper/css";

interface ProductSliderProps {
  products: Product[];
  compact?: boolean;
  className?: string;
  showNav?: boolean;
}

export function ProductSlider({
  products,
  compact = true,
  className,
  showNav = true,
}: ProductSliderProps) {
  const swiperRef = useRef<SwiperType | null>(null);

  if (products.length === 0) return null;

  return (
    <div className={cn("group/slider relative overflow-hidden", className)}>
      {showNav && products.length > 3 && (
        <>
          <button
            type="button"
            onClick={() => swiperRef.current?.slidePrev()}
            className="absolute top-[38%] right-1 z-10 hidden size-9 -translate-y-1/2 items-center justify-center rounded-full border border-border/60 bg-white/95 text-foreground opacity-0 shadow-md backdrop-blur-sm transition-all hover:bg-white group-hover/slider:opacity-100 md:flex"
            aria-label="محصول قبلی"
          >
            <ChevronRight className="size-4" />
          </button>
          <button
            type="button"
            onClick={() => swiperRef.current?.slideNext()}
            className="absolute top-[38%] left-1 z-10 hidden size-9 -translate-y-1/2 items-center justify-center rounded-full border border-border/60 bg-white/95 text-foreground opacity-0 shadow-md backdrop-blur-sm transition-all hover:bg-white group-hover/slider:opacity-100 md:flex"
            aria-label="محصول بعدی"
          >
            <ChevronLeft className="size-4" />
          </button>
        </>
      )}

      <Swiper
        dir="rtl"
        modules={[FreeMode, Mousewheel]}
        spaceBetween={12}
        slidesPerView={2.15}
        grabCursor
        simulateTouch
        allowTouchMove
        resistanceRatio={0.65}
        freeMode={{
          enabled: true,
          momentum: true,
          momentumRatio: 0.85,
          sticky: false,
        }}
        mousewheel={{
          forceToAxis: true,
          sensitivity: 0.9,
          releaseOnEdges: true,
        }}
        onSwiper={(swiper) => {
          swiperRef.current = swiper;
        }}
        breakpoints={{
          480: { slidesPerView: 2.3, spaceBetween: 12 },
          640: { slidesPerView: 2.8, spaceBetween: 14 },
          768: { slidesPerView: 3.2, spaceBetween: 16 },
          1024: { slidesPerView: 4, spaceBetween: 16 },
          1280: { slidesPerView: 5, spaceBetween: 20 },
        }}
        className="w-full !overflow-hidden py-1 cursor-grab active:cursor-grabbing"
      >
        {products.map((product) => (
          <SwiperSlide key={product.id} className="!h-auto select-none">
            <ProductCard product={product} compact={compact} className="h-full" />
          </SwiperSlide>
        ))}
      </Swiper>
    </div>
  );
}
