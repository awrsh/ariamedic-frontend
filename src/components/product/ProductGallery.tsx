"use client";

import { useState } from "react";
import Image from "next/image";
import { ZoomIn } from "lucide-react";
import { cn } from "@/lib/utils";
import { Modal } from "@/components/ui/Modal";
import { useReducedMotion } from "@/lib/hooks";

interface ProductGalleryProps {
  images: string[];
  name: string;
}

export function ProductGallery({ images, name }: ProductGalleryProps) {
  const [selected, setSelected] = useState(0);
  const [zoomOpen, setZoomOpen] = useState(false);
  const reducedMotion = useReducedMotion();

  return (
    <>
      <div className="space-y-3">
        <div
          className="group relative aspect-square overflow-hidden rounded-2xl bg-muted/30 cursor-zoom-in"
          onClick={() => setZoomOpen(true)}
        >
          <Image
            src={images[selected]}
            alt={name}
            fill
            sizes="(max-width: 768px) 100vw, 50vw"
            className={cn(
              "object-cover transition-transform duration-500",
              !reducedMotion && "group-hover:scale-105"
            )}
            priority
          />
          <div className="absolute bottom-3 left-3 flex items-center gap-1 rounded-lg bg-black/50 px-2 py-1 text-xs text-white opacity-0 transition-opacity group-hover:opacity-100">
            <ZoomIn className="size-3.5" />
            بزرگنمایی
          </div>
        </div>
        {images.length > 1 && (
          <div className="flex gap-2 overflow-x-auto scrollbar-hide">
            {images.map((img, i) => (
              <button
                key={i}
                onClick={() => setSelected(i)}
                className={cn(
                  "relative size-16 shrink-0 overflow-hidden rounded-xl border-2 transition-colors md:size-20",
                  selected === i ? "border-primary" : "border-transparent"
                )}
                aria-label={`تصویر ${i + 1}`}
              >
                <Image src={img} alt="" fill className="object-cover" />
              </button>
            ))}
          </div>
        )}
      </div>

      <Modal open={zoomOpen} onOpenChange={setZoomOpen} title={name}>
        <div className="relative aspect-square w-full overflow-hidden rounded-xl">
          <Image src={images[selected]} alt={name} fill className="object-contain" />
        </div>
      </Modal>
    </>
  );
}
