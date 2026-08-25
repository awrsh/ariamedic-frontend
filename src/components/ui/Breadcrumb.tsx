import Link from "next/link";
import { ChevronLeft } from "lucide-react";
import { cn } from "@/lib/utils";

interface BreadcrumbItem {
  label: string;
  href?: string;
}

interface BreadcrumbProps {
  items: BreadcrumbItem[];
  className?: string;
}

export function Breadcrumb({ items, className }: BreadcrumbProps) {
  return (
    <nav
      aria-label="مسیر صفحه"
      className={cn("scrollbar-hide max-w-full overflow-x-auto", className)}
    >
      <ol className="flex w-max max-w-full items-center gap-1 whitespace-nowrap text-sm">
        {items.map((item, index) => (
          <li key={index} className="flex shrink-0 items-center gap-1">
            {index > 0 && (
              <ChevronLeft
                className="size-3.5 shrink-0 text-muted-foreground/50 rotate-180"
                aria-hidden
              />
            )}
            {item.href ? (
              <Link
                href={item.href}
                className="text-muted-foreground transition-colors hover:text-primary"
              >
                {item.label}
              </Link>
            ) : (
              <span className="max-w-[45vw] truncate font-medium text-foreground md:max-w-none">
                {item.label}
              </span>
            )}
          </li>
        ))}
      </ol>
    </nav>
  );
}
