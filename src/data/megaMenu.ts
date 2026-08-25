export interface MegaMenuSubItem {
  name: string;
  href: string;
}

export interface MegaMenuGroup {
  id: string;
  name: string;
  href: string;
  image: string;
  description: string;
  subcategories: MegaMenuSubItem[];
}

export const megaMenuGroups: MegaMenuGroup[] = [
  {
    id: "health-tools",
    name: "ابزار سلامت",
    href: "/shop?category=blood-pressure",
    image: "/banners/massager.webp",
    description: "فشارسنج، گلوکومتر، تب‌سنج و تجهیزات پایش سلامت",
    subcategories: [
      { name: "فشارسنج دیجیتال", href: "/shop?category=blood-pressure" },
      { name: "دستگاه قند خون", href: "/shop?category=glucose-meter" },
      { name: "تب‌سنج", href: "/shop?category=thermometer" },
      { name: "تجهیزات پزشکی خانگی", href: "/shop?category=home-medical" },
      { name: "ماساژور", href: "/shop?category=rehabilitation" },
    ],
  },
  {
    id: "orthopedic",
    name: "محصولات ارتوپدی",
    href: "/shop?category=orthopedic",
    image: "/banners/knee-brace.webp",
    description: "زانوبند، مچ‌بند، گردنبند و ساپورت‌های طبی",
    subcategories: [
      { name: "زانوبند", href: "/shop?category=orthopedic" },
      { name: "مچ بند دست", href: "/shop?category=orthopedic" },
      { name: "گردنبند طبی", href: "/shop?category=orthopedic" },
      { name: "قوزبند", href: "/shop?category=orthopedic" },
      { name: "آرنج بند", href: "/shop?category=orthopedic" },
      { name: "کمربند طبی", href: "/shop?category=orthopedic" },
    ],
  },
  {
    id: "respiratory",
    name: "تجهیزات تنفسی",
    href: "/shop?category=respiratory",
    image: "/banners/back-brace.webp",
    description: "نبولایزر، پالس اکسیمتر و تجهیزات تنفسی",
    subcategories: [
      { name: "نبولایزر", href: "/shop?category=respiratory" },
      { name: "پالس اکسیمتر", href: "/shop?category=respiratory" },
      { name: "دستگاه تقویت تنفس", href: "/shop?category=respiratory" },
      { name: "ماسک تنفسی", href: "/shop?category=respiratory" },
    ],
  },
  {
    id: "rehabilitation",
    name: "فیزیوتراپی و توانبخشی",
    href: "/shop?category=rehabilitation",
    image: "/banners/heating-belt.webp",
    description: "دستگاه فیزیوتراپی، ماساژور و ابزار توانبخشی",
    subcategories: [
      { name: "دستگاه فیزیوتراپی", href: "/shop?category=rehabilitation" },
      { name: "ماساژور برقی", href: "/shop?category=rehabilitation" },
      { name: "کمربند گرمایشی", href: "/shop?category=rehabilitation" },
      { name: "ابزار تمرین", href: "/shop?category=rehabilitation" },
    ],
  },
  {
    id: "pillow",
    name: "بالشت و پشتی طبی",
    href: "/shop?category=home-medical",
    image: "/banners/hero-cushion.webp",
    description: "بالشت طبی، زیرنشیمنی و پشتی کمری",
    subcategories: [
      { name: "بالشت طبی", href: "/shop?category=home-medical" },
      { name: "بالش نشیمن ارگونومیک", href: "/shop?category=home-medical" },
      { name: "پشتی کمری", href: "/shop?category=orthopedic" },
      { name: "زیر نشیمنی", href: "/shop?category=home-medical" },
    ],
  },
  {
    id: "care",
    name: "مراقبت و پانسمان",
    href: "/shop?category=dressing",
    image: "/banners/hero-cushion.webp",
    description: "لوازم پانسمان، مراقبت سالمندان و مادر و کودک",
    subcategories: [
      { name: "لوازم پانسمان", href: "/shop?category=dressing" },
      { name: "مراقبت از سالمندان", href: "/shop?category=elderly-care" },
      { name: "مادر و کودک", href: "/shop?category=mother-child" },
      { name: "پد و گاز استریل", href: "/shop?category=dressing" },
    ],
  },
];

export const quickNavLinks = [
  { label: "صفحه اصلی", href: "/" },
  { label: "فروشگاه", href: "/shop" },
  { label: "پیگیری سفارش", href: "/account/orders" },
  { label: "تماس با ما", href: "/contact" },
];
