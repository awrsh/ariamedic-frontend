"use client";

import type { ReactNode } from "react";
import { usePathname } from "next/navigation";
import { infoNav } from "@/data/info";
import { toPersianDigits } from "@/lib/format";

interface InfoPageLayoutProps {
  title: string;
  description?: string;
  children: ReactNode;
}

function navIndex(href: string) {
  const i = infoNav.findIndex((item) => item.href === href);
  return toPersianDigits(String(Math.max(i, 0) + 1).padStart(2, "0"));
}

export function InfoPageLayout({ title, description, children }: InfoPageLayoutProps) {
  const pathname = usePathname();
  const currentIndex = navIndex(pathname);

  return (
    <div className="relative min-w-0 pb-24 md:pb-16">
      <header className="relative overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(1200px_circle_at_100%_-10%,rgba(13,110,153,0.16),transparent_55%),radial-gradient(800px_circle_at_0%_120%,rgba(13,110,153,0.08),transparent_50%)]" />
        <div className="info-grain absolute inset-0 opacity-[0.07]" />
        <div className="relative container mx-auto min-w-0 px-4 pt-8 pb-8 sm:pt-10 sm:pb-10 md:pt-12 md:pb-12">
          <div className="flex items-center justify-between gap-4 text-[11px] tracking-[0.28em] text-muted-foreground">
            <span>آریا مدیکال</span>
            <span dir="ltr" className="font-medium text-primary">
              {currentIndex} / {toPersianDigits(String(infoNav.length).padStart(2, "0"))}
            </span>
          </div>

          <div className="mt-6 grid items-end gap-5 md:mt-8 md:grid-cols-[minmax(0,1.2fr)_minmax(0,0.8fr)] md:gap-16">
            <h1 className="max-w-[14ch] text-[clamp(2.1rem,6vw,4.5rem)] font-semibold leading-[1.05] tracking-tight">
              {title}
            </h1>
            {description ? (
              <p className="max-w-md text-base leading-8 text-muted-foreground md:mb-1 md:justify-self-end md:text-lg md:leading-9">
                {description}
              </p>
            ) : null}
          </div>
        </div>
      </header>

      <div className="container mx-auto min-w-0 px-4 py-8 sm:py-12 md:py-16">{children}</div>
    </div>
  );
}
