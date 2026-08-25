"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { infoNav } from "@/data/info";
import { toPersianDigits } from "@/lib/format";
import { cn } from "@/lib/utils";

export function isInfoPath(pathname: string) {
  return infoNav.some((item) => item.href === pathname);
}

function navIndex(href: string) {
  const i = infoNav.findIndex((item) => item.href === href);
  return toPersianDigits(String(Math.max(i, 0) + 1).padStart(2, "0"));
}

export function InfoSubnav() {
  const pathname = usePathname();

  if (!isInfoPath(pathname)) return null;

  return (
    <nav aria-label="صفحات راهنما" className="border-t border-border/40">
      <div className="container mx-auto min-w-0 px-3 sm:px-4">
        <div className="flex gap-1 overflow-x-auto py-1.5 scrollbar-hide">
          {infoNav.map((item) => {
            const active = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "flex shrink-0 items-baseline gap-1.5 rounded-full px-3 py-1.5 text-[13px] transition-colors",
                  active
                    ? "bg-primary text-primary-foreground"
                    : "text-muted-foreground hover:bg-muted hover:text-foreground"
                )}
              >
                <span className={cn("font-mono text-[10px]", active ? "text-white/70" : "text-primary/70")}>
                  {navIndex(item.href)}
                </span>
                {item.label}
              </Link>
            );
          })}
        </div>
      </div>
    </nav>
  );
}
