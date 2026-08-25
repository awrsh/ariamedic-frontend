"use client";

import { toPersianDigits } from "@/lib/format";
import { Plus } from "lucide-react";
import { useSiteSettings } from "@/context/SiteSettingsContext";
import { faqItems as fallbackFaqs } from "@/data/info";

export function FaqList() {
  const { settings } = useSiteSettings();
  const faqItems = settings?.faqs?.length ? settings.faqs : fallbackFaqs;

  return (
    <div className="border-t border-foreground/10">
      {faqItems.map((item, i) => (
        <details
          key={item.q}
          className="info-faq group border-b border-foreground/10"
        >
          <summary className="flex cursor-pointer list-none items-start gap-4 py-6 md:gap-8 md:py-8">
            <span className="mt-1 w-8 shrink-0 font-mono text-xs text-primary md:w-10 md:text-sm">
              {toPersianDigits(String(i + 1).padStart(2, "0"))}
            </span>
            <span className="flex-1 text-lg font-medium leading-snug md:text-2xl md:leading-snug">
              {item.q}
            </span>
            <Plus className="mt-1 size-5 shrink-0 text-muted-foreground transition-transform duration-300 group-open:rotate-45" />
          </summary>
          <p className="max-w-2xl pb-7 pr-12 text-base leading-8 text-muted-foreground md:pr-20 md:pb-10 md:text-lg md:leading-9">
            {item.a}
          </p>
        </details>
      ))}
    </div>
  );
}
