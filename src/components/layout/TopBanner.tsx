"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { X } from "lucide-react";
import { useSiteSettings } from "@/context/SiteSettingsContext";
import { resolveMediaUrl } from "@/lib/catalog";

export function TopBanner() {
  const { settings } = useSiteSettings();
  const [dismissed, setDismissed] = useState(false);
  const promoBanner = settings?.promoBanner;

  if (!promoBanner?.enabled || dismissed) return null;

  const image = promoBanner.image ? resolveMediaUrl(promoBanner.image) : "";

  const content = (
    <p className="min-w-0 truncate text-center text-[11px] font-medium sm:text-xs">
      {promoBanner.text}
      {promoBanner.cta && promoBanner.href && (
        <span className="ms-2 underline underline-offset-2">{promoBanner.cta}</span>
      )}
    </p>
  );

  return (
    <div
      className={`relative z-[51] text-primary-foreground ${
        image ? "min-h-12 sm:min-h-14" : "bg-primary"
      }`}
    >
      {image ? (
        <>
          <Image
            src={image}
            alt=""
            fill
            className="object-cover"
            sizes="100vw"
            priority
          />
          <div className="absolute inset-0 bg-primary/75" />
        </>
      ) : null}
      <div className="relative container mx-auto flex min-h-8 items-center justify-center gap-2 px-8 py-1.5 sm:min-h-9">
        {promoBanner.href ? (
          <Link href={promoBanner.href} className="min-w-0 flex-1">
            {content}
          </Link>
        ) : (
          <div className="min-w-0 flex-1">{content}</div>
        )}
        <button
          type="button"
          onClick={() => setDismissed(true)}
          className="absolute top-1/2 left-2 -translate-y-1/2 rounded p-1 opacity-80 hover:opacity-100 sm:left-3"
          aria-label="بستن بنر"
        >
          <X className="size-3.5" />
        </button>
      </div>
    </div>
  );
}
