"use client";

import * as Tabs from "@radix-ui/react-tabs";
import * as Accordion from "@radix-ui/react-accordion";
import { ChevronDown } from "lucide-react";
import type { Product } from "@/types";
import { Rating } from "@/components/ui/Rating";
import { toPersianDigits, formatDate } from "@/lib/format";
import { useMediaQuery } from "@/lib/hooks";
import { cn } from "@/lib/utils";

interface ProductTabsProps {
  product: Product;
}

export function ProductTabs({ product }: ProductTabsProps) {
  const isMobile = useMediaQuery("(max-width: 768px)");

  const sections = [
    {
      id: "intro",
      title: "معرفی محصول",
      content: <p className="text-sm leading-relaxed text-muted-foreground">{product.description}</p>,
    },
    {
      id: "specs",
      title: "مشخصات فنی",
      content: (
        <table className="w-full text-sm">
          <tbody>
            {product.specifications.map((spec, i) => (
              <tr key={i} className="border-b border-border/50">
                <td className="py-3 pr-4 font-medium text-muted-foreground">{spec.label}</td>
                <td className="py-3">{spec.value}</td>
              </tr>
            ))}
          </tbody>
        </table>
      ),
    },
    {
      id: "usage",
      title: "نحوه استفاده",
      content: <p className="text-sm leading-relaxed text-muted-foreground">{product.usage}</p>,
    },
    {
      id: "reviews",
      title: "نظرات کاربران",
      content: (
        <div className="space-y-4">
          {product.reviews.length > 0 ? (
            product.reviews.map((review) => (
              <div key={review.id} className="rounded-xl border border-border/50 p-4">
                <div className="mb-2 flex items-center justify-between">
                  <span className="text-sm font-medium">{review.author}</span>
                  <span className="text-xs text-muted-foreground">{formatDate(review.date)}</span>
                </div>
                <Rating rating={review.rating} showCount={false} size="sm" />
                <p className="mt-2 text-sm text-muted-foreground">{review.comment}</p>
              </div>
            ))
          ) : (
            <p className="text-sm text-muted-foreground">هنوز نظری ثبت نشده است.</p>
          )}
        </div>
      ),
    },
    {
      id: "faq",
      title: "سوالات متداول",
      content: (
        <div className="space-y-3">
          {product.faqs.length > 0 ? (
            product.faqs.map((faq, i) => (
              <div key={i} className="rounded-xl border border-border/50 p-4">
                <p className="text-sm font-medium">{faq.question}</p>
                <p className="mt-2 text-sm text-muted-foreground">{faq.answer}</p>
              </div>
            ))
          ) : (
            <p className="text-sm text-muted-foreground">سوالی ثبت نشده است.</p>
          )}
        </div>
      ),
    },
  ];

  if (isMobile) {
    return (
      <Accordion.Root type="multiple" className="space-y-2">
        {sections.map((section) => (
          <Accordion.Item
            key={section.id}
            value={section.id}
            className="overflow-hidden rounded-xl border border-border/50"
          >
            <Accordion.Header>
              <Accordion.Trigger className="flex w-full items-center justify-between px-4 py-3 text-sm font-semibold hover:bg-muted/50 [&[data-state=open]>svg]:rotate-180">
                {section.title}
                <ChevronDown className="size-4 transition-transform duration-200" />
              </Accordion.Trigger>
            </Accordion.Header>
            <Accordion.Content className="overflow-hidden data-[state=closed]:animate-accordion-up data-[state=open]:animate-accordion-down">
              <div className="px-4 pb-4">{section.content}</div>
            </Accordion.Content>
          </Accordion.Item>
        ))}
      </Accordion.Root>
    );
  }

  return (
    <Tabs.Root defaultValue="intro">
      <Tabs.List className="mb-6 flex gap-1 overflow-x-auto border-b border-border scrollbar-hide">
        {sections.map((section) => (
          <Tabs.Trigger
            key={section.id}
            value={section.id}
            className={cn(
              "shrink-0 px-4 py-3 text-sm font-medium text-muted-foreground transition-colors",
              "border-b-2 border-transparent hover:text-foreground",
              "data-[state=active]:border-primary data-[state=active]:text-primary"
            )}
          >
            {section.title}
            {section.id === "reviews" && (
              <span className="mr-1 text-xs">({toPersianDigits(product.reviewsCount)})</span>
            )}
          </Tabs.Trigger>
        ))}
      </Tabs.List>
      {sections.map((section) => (
        <Tabs.Content key={section.id} value={section.id}>
          {section.content}
        </Tabs.Content>
      ))}
    </Tabs.Root>
  );
}
