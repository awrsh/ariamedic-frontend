import type { Brand } from "@/types";

export const brands: Brand[] = [
  {
    "id": "18",
    "name": "متفرقه",
    "slug": "متفرقه",
    "logo": "م"
  },
  {
    "id": "16",
    "name": "متفرقه",
    "slug": "miscellaneous",
    "logo": "م"
  },
  {
    "id": "23",
    "name": "بی ول",
    "slug": "بی-ول",
    "logo": "ب"
  },
  {
    "id": "20",
    "name": "بادی کر",
    "slug": "body-care-pc",
    "logo": "ب"
  },
  {
    "id": "33",
    "name": "ایران بهکار",
    "slug": "ایران-بهکار",
    "logo": "ا"
  },
  {
    "id": "5",
    "name": "امرن",
    "slug": "omron",
    "logo": "ا"
  },
  {
    "id": "32",
    "name": "جی تی اس",
    "slug": "جی-تی-اس",
    "logo": "ج"
  },
  {
    "id": "39",
    "name": "مدیکس",
    "slug": "مدیکس",
    "logo": "م"
  },
  {
    "id": "1",
    "name": "فوکسی",
    "slug": "foxy-new",
    "logo": "ف"
  },
  {
    "id": "8",
    "name": "دیابان",
    "slug": "دیابان",
    "logo": "د"
  },
  {
    "id": "10",
    "name": "فریسنس",
    "slug": "فریسنس",
    "logo": "ف"
  },
  {
    "id": "11",
    "name": "دیابان",
    "slug": "diaban",
    "logo": "د"
  }
];

export function getBrandBySlug(slug: string) {
  return brands.find((b) => b.slug === slug);
}
