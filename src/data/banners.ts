export interface PromoBanner {
  enabled: boolean;
  text: string;
  href?: string;
  cta?: string;
}

/** بنر باریک بالای هدر — برای خاموش کردن `enabled` را false کنید. */
export const promoBanner: PromoBanner = {
  enabled: true,
  text: "جشنواره سلامت — ارسال رایگان سفارش‌های بالای ۲ میلیون تومان",
  href: "/shop",
  cta: "مشاهده",
};

export interface HeroBanner {
  id: string;
  image: string;
  imageAlt: string;
  href?: string;
  /** اگر خالی باشد فقط تصویر نمایش داده می‌شود */
  overlay?: {
    badge?: string;
    title?: string;
    description?: string;
    cta?: { label: string; href: string };
  };
}

export const heroBanners: HeroBanner[] = [
  {
    id: "main",
    image: "/banners/hero-cushion.webp",
    imageAlt: "تجهیزات پزشکی",
    href: "/shop",
    overlay: {
      badge: "فروشگاه تخصصی",
      title: "تجهیزات پزشکی اصل",
      description: "ضمانت اصالت، ارسال سریع و مشاوره تخصصی",
      cta: { label: "مشاهده محصولات", href: "/shop" },
    },
  },
  {
    id: "orthopedic",
    image: "/banners/knee-brace.webp",
    imageAlt: "محصولات ارتوپدی",
    href: "/shop?category=orthopedic",
    overlay: {
      title: "محصولات ارتوپدی",
      cta: { label: "مشاهده", href: "/shop?category=orthopedic" },
    },
  },
  {
    id: "massager",
    image: "/banners/massager.webp",
    imageAlt: "ماساژور",
    href: "/shop?category=rehabilitation",
  },
];
