"use client";

import { useSiteSettings } from "@/context/SiteSettingsContext";
import { HeroSection } from "@/components/home/HeroSection";
import { CategorySection } from "@/components/home/CategorySection";
import { NeedsSection } from "@/components/home/NeedsSection";
import { ProductsHomeSection } from "@/components/home/ProductsHomeSection";
import { FeatureBento } from "@/components/ui/feature-bento";
import type { HomeSectionConfig } from "@/lib/catalog";

function fallbackSections(): HomeSectionConfig[] {
  return [
    { id: "hero", type: "hero", enabled: true },
    { id: "categories", type: "categories", enabled: true, title: "دسته‌بندی‌ها" },
    { id: "bento", type: "bento", enabled: true },
    {
      id: "best-sellers",
      type: "products",
      enabled: true,
      title: "پرفروش‌ترین محصولات",
      subtitle: "محبوب‌ترین انتخاب مشتریان",
      href: "/shop?sort=popular",
      source: "bestSeller",
      limit: 12,
    },
    {
      id: "special-offers",
      type: "products",
      enabled: true,
      title: "پیشنهادهای ویژه",
      subtitle: "تخفیف‌های محدود زمانی",
      href: "/shop?offers=true",
      source: "specialOffer",
      limit: 12,
      showCountdown: true,
    },
    { id: "needs", type: "needs", enabled: true },
  ];
}

export function HomeSectionsRenderer() {
  const { settings } = useSiteSettings();
  const sections =
    settings?.homeSections?.length ? settings.homeSections : fallbackSections();

  return (
    <>
      {sections
        .filter((section) => section.enabled)
        .map((section) => {
          switch (section.type) {
            case "hero":
              return <HeroSection key={section.id} />;
            case "categories":
              return (
                <CategorySection
                  key={section.id}
                  title={section.title}
                  forceShow
                />
              );
            case "bento":
              return (
                <FeatureBento
                  key={section.id}
                  tiles={section.bentoTiles}
                  forceShow
                />
              );
            case "products":
              return <ProductsHomeSection key={section.id} section={section} />;
            case "needs":
              return <NeedsSection key={section.id} forceShow />;
            default: {
              const _exhaustive: never = section.type;
              void _exhaustive;
              return null;
            }
          }
        })}
    </>
  );
}
