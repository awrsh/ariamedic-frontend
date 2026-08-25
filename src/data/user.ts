import type { User, CartItem } from "@/types";
import { products } from "@/data/products";

function orderItems(...entries: [string, number][]): CartItem[] {
  return entries
    .map(([id, quantity]) => {
      const product = products.find((p) => p.id === id);
      return product ? { product, quantity } : null;
    })
    .filter((item): item is CartItem => item !== null);
}

export const mockUser: User = {
  name: "مریم رضایی",
  email: "maryam.rezaei@example.com",
  phone: "۰۹۱۲۱۲۳۴۵۶۷",
  walletBalance: 250000,
  addresses: [
    {
      id: "1",
      title: "منزل",
      fullName: "مریم رضایی",
      phone: "۰۹۱۲۱۲۳۴۵۶۷",
      province: "تهران",
      city: "تهران",
      address: "خیابان ولیعصر، کوچه ۱۲، پلاک ۴۵، واحد ۳",
      postalCode: "۱۴۳۵۶۷۸۹۰۱",
      isDefault: true,
    },
    {
      id: "2",
      title: "محل کار",
      fullName: "مریم رضایی",
      phone: "۰۹۱۲۱۲۳۴۵۶۷",
      province: "تهران",
      city: "تهران",
      address: "خیابان شریعتی، برج پزشکی، طبقه ۵",
      postalCode: "۱۶۳۴۵۶۷۸۹۰",
      isDefault: false,
    },
  ],
  orders: [
    {
      id: "ORD-1403-001",
      date: "2025-11-20",
      status: "delivered",
      total: 5280000,
      trackingCode: "TRK-987654321",
      items: orderItems(["19967154", 1], ["498655", 1]),
    },
    {
      id: "ORD-1403-002",
      date: "2025-12-05",
      status: "shipped",
      total: 1990000,
      trackingCode: "TRK-123456789",
      items: orderItems(["9638899", 1]),
    },
    {
      id: "ORD-1403-003",
      date: "2026-01-15",
      status: "processing",
      total: 3850000,
      items: orderItems(["3892000", 1], ["8852529", 2]),
    },
  ],
};

export const checkoutSteps = [
  { id: 1, title: "اطلاعات گیرنده", description: "نام و شماره تماس" },
  { id: 2, title: "آدرس", description: "آدرس تحویل سفارش" },
  { id: 3, title: "روش ارسال", description: "انتخاب نحوه ارسال" },
  { id: 4, title: "پرداخت", description: "روش پرداخت" },
  { id: 5, title: "تأیید", description: "بررسی و ثبت سفارش" },
];

export const shippingMethods = [
  { id: "express", name: "ارسال فوری", price: 85000, duration: "۱-۲ روز کاری" },
  { id: "standard", name: "ارسال عادی", price: 45000, duration: "۳-۵ روز کاری" },
  { id: "free", name: "ارسال رایگان", price: 0, duration: "۵-۷ روز کاری", minOrder: 2000000 },
];

export const paymentMethods = [
  { id: "online", name: "پرداخت آنلاین", description: "درگاه بانکی امن" },
  { id: "cod", name: "پرداخت در محل", description: "پرداخت هنگام تحویل" },
  { id: "wallet", name: "کیف پول", description: "استفاده از اعتبار حساب" },
];

export const trustFeatures = [
  { id: "1", title: "ارسال سریع", description: "تحویل ۱ تا ۳ روز کاری", icon: "Truck" },
  { id: "2", title: "تضمین اصالت", description: "کالای ۱۰۰٪ اصل", icon: "ShieldCheck" },
  { id: "3", title: "پشتیبانی تخصصی", description: "مشاوره پزشکی رایگان", icon: "Headphones" },
  { id: "4", title: "پرداخت امن", description: "درگاه بانکی معتبر", icon: "CreditCard" },
  { id: "5", title: "ضمانت بازگشت", description: "۷ روز ضمانت بازگشت", icon: "RotateCcw" },
];

export const recentSearches = ["فشارسنج", "گلوکومتر", "Omron", "نبولایزر"];
export const popularSearches = ["فشارسنج دیجیتال", "پالس اکسیمتر", "تب‌سنج", "ماسک N95"];
