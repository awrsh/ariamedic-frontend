"use client";

import Link from "next/link";
import { ArrowUpLeft } from "lucide-react";
import { InfoPageLayout } from "@/components/info/InfoPageLayout";
import { useSiteSettings } from "@/context/SiteSettingsContext";
import { toPersianDigits } from "@/lib/format";

const fallback = {
  title: "درباره ما",
  description:
    "فروشگاه تخصصی تجهیزات پزشکی و محصولات سلامت؛ برای خانه و برای کار حرفه‌ای.",
  intro:
    "از سال ۱۴۰۰ با یک هدف ساده جلو آمدیم: کالای پزشکی اصل، بدون ابهام، با مشاوره‌ای که واقعاً به درد بخورد.",
  footer:
    "در کاتالوگ، فشارسنج، گلوکومتر، تجهیزات تنفسی، ارتوپدی، فیزیوتراپی و لوازم مراقبتی را با جزئیات کامل پیدا می‌کنید.",
  stats: [
    { value: "۱۴۰۰", label: "شروع مسیر" },
    { value: "۷", label: "روز فرصت بازگشت" },
    { value: "۱۰۰٪", label: "ضمانت اصالت" },
  ],
  values: [
    { title: "اصالت", text: "هر کالا با مشخصات شفاف و ضمانت اصل بودن عرضه می‌شود." },
    { title: "مشاوره", text: "قبل از خرید، انتخاب را با پشتیبانی تخصصی جلو می‌برید." },
    { title: "ارسال", text: "از پیک فوری تا ارسال رایگان، مسیر تحویل روشن است." },
    { title: "پشتیبانی", text: "بعد از خرید هم کنار شما هستیم؛ از پیگیری تا مرجوعی." },
  ],
};

export function AboutPageContent() {
  const { settings } = useSiteSettings();
  const page = settings?.infoPages?.about ?? fallback;

  return (
    <InfoPageLayout title={page.title} description={page.description}>
      <div className="grid gap-12 md:grid-cols-12 md:gap-16">
        <p className="text-xl font-medium leading-10 tracking-tight text-foreground md:col-span-7 md:text-3xl md:leading-[1.45]">
          {page.intro}
        </p>
        <div className="flex flex-col justify-between gap-8 md:col-span-5">
          {page.stats.map((stat) => (
            <div key={stat.label} className="border-t border-foreground/10 pt-4">
              <p className="text-4xl font-semibold tracking-tight md:text-5xl">
                {stat.value}
              </p>
              <p className="mt-1 text-sm text-muted-foreground">{stat.label}</p>
            </div>
          ))}
        </div>
      </div>

      <div className="mt-16 grid gap-px overflow-hidden rounded-[2rem] bg-border/70 md:mt-24 md:grid-cols-2">
        {page.values.map((item, i) => (
          <div key={item.title} className="relative min-h-[220px] bg-card p-8 md:p-10">
            <span className="absolute left-8 top-8 font-mono text-xs text-primary/50">
              {toPersianDigits(String(i + 1).padStart(2, "0"))}
            </span>
            <h2 className="text-2xl font-semibold tracking-tight">{item.title}</h2>
            <p className="mt-4 max-w-sm text-muted-foreground leading-8">{item.text}</p>
          </div>
        ))}
      </div>

      <p className="mt-16 max-w-2xl text-lg leading-9 text-muted-foreground">
        {page.footer}{" "}
        <Link href="/contact" className="inline-flex items-center gap-1 font-medium text-foreground">
          با ما صحبت کنید
          <ArrowUpLeft className="size-4" />
        </Link>
      </p>
    </InfoPageLayout>
  );
}
