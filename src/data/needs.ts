import type { NeedCategory } from "@/types";

export const needCategories: NeedCategory[] = [
  {
    id: "1",
    title: "برای سالمندان",
    description: "فشارسنج، ویلچر و تجهیزات کمکی",
    icon: "Users",
    products: ["dkp-19967154", "dkp-8702566", "dkp-156209", "dkp-498655"],
    color: "from-blue-500/10 to-blue-600/5",
  },
  {
    id: "2",
    title: "مراقبت در منزل",
    description: "تجهیزات پزشکی خانگی برای استفاده روزمره",
    icon: "Home",
    products: ["dkp-360732", "dkp-17025071", "dkp-1787072", "dkp-2146064"],
    color: "from-teal-500/10 to-teal-600/5",
  },
  {
    id: "3",
    title: "کنترل دیابت",
    description: "گلوکومتر، نوار تست و لوازم جانبی",
    icon: "Droplets",
    products: ["dkp-9638899", "dkp-18595931", "dkp-20432689", "dkp-175450"],
    color: "from-emerald-500/10 to-emerald-600/5",
  },
  {
    id: "4",
    title: "مراقبت تنفسی",
    description: "نبولایزر، اکسی‌ژن‌سنج و تجهیزات تنفسی",
    icon: "Wind",
    products: ["dkp-14013875", "dkp-357336", "dkp-851105", "dkp-1930947"],
    color: "from-sky-500/10 to-sky-600/5",
  },
];
