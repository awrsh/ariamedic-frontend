import type { Category } from "@/types";

export const categories: Category[] = [
  {
    id: "1",
    name: "فشارسنج",
    slug: "blood-pressure",
    icon: "HeartPulse",
    description: "فشارسنج دیجیتال و آنالوگ با دقت بالا",
    productCount: 10,
  },
  {
    id: "2",
    name: "دستگاه قند خون",
    slug: "glucose-meter",
    icon: "Droplets",
    description: "گلوکومتر و لوازم جانبی کنترل دیابت",
    productCount: 10,
  },
  {
    id: "3",
    name: "تب‌سنج",
    slug: "thermometer",
    icon: "Thermometer",
    description: "تب‌سنج دیجیتال، لیزری و تماسی",
    productCount: 10,
  },
  {
    id: "4",
    name: "تجهیزات تنفسی",
    slug: "respiratory",
    icon: "Wind",
    description: "نبولایزر، اکسیژن‌سنج و تجهیزات تنفسی",
    productCount: 10,
  },
  {
    id: "5",
    name: "ارتوپدی",
    slug: "orthopedic",
    icon: "Bone",
    description: "زانوبند، مچ‌بند و تجهیزات ارتوپدی",
    productCount: 10,
  },
  {
    id: "6",
    name: "تجهیزات توانبخشی",
    slug: "rehabilitation",
    icon: "Activity",
    description: "تجهیزات فیزیوتراپی و توانبخشی",
    productCount: 10,
  },
  {
    id: "7",
    name: "مراقبت از سالمندان",
    slug: "elderly-care",
    icon: "Users",
    description: "محصولات تخصصی مراقبت از سالمندان",
    productCount: 10,
  },
  {
    id: "8",
    name: "مادر و کودک",
    slug: "mother-child",
    icon: "Baby",
    description: "محصولات سلامت مادر و کودک",
    productCount: 10,
  },
  {
    id: "9",
    name: "لوازم پانسمان",
    slug: "dressing",
    icon: "Bandage",
    description: "پانسمان، گاز و لوازم زخم",
    productCount: 10,
  },
  {
    id: "10",
    name: "تجهیزات پزشکی خانگی",
    slug: "home-medical",
    icon: "Home",
    description: "تجهیزات پزشکی برای استفاده در منزل",
    productCount: 10,
  },
];

export function getCategoryBySlug(slug: string) {
  return categories.find((c) => c.slug === slug);
}
