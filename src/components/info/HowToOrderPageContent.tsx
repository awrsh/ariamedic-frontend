"use client";

import Link from "next/link";
import { ArrowUpLeft } from "lucide-react";
import { InfoPageLayout } from "@/components/info/InfoPageLayout";
import { useSiteSettings } from "@/context/SiteSettingsContext";
import { toPersianDigits } from "@/lib/format";

const fallback = {
  title: "نحوه سفارش",
  description: "شش قدم تا ثبت سفارش؛ بدون فرم اضافه و بدون ابهام در مسیر.",
  steps: [
    { title: "انتخاب محصول", text: "از فروشگاه یا دسته‌بندی‌ها محصول را پیدا کنید." },
    { title: "افزودن به سبد", text: "تعداد را مشخص کنید و به سبد اضافه کنید." },
    { title: "بررسی سبد", text: "تعداد را اصلاح کنید سپس ادامه خرید را بزنید." },
    { title: "آدرس و ارسال", text: "اطلاعات گیرنده و روش ارسال را انتخاب کنید." },
    { title: "پرداخت", text: "روش پرداخت را انتخاب و سفارش را تأیید کنید." },
    { title: "پیگیری", text: "وضعیت سفارش از حساب کاربری قابل مشاهده است." },
  ],
};

export function HowToOrderPageContent() {
  const { settings } = useSiteSettings();
  const page = settings?.infoPages?.howToOrder ?? fallback;

  return (
    <InfoPageLayout title={page.title} description={page.description}>
      <ol className="grid gap-px overflow-hidden rounded-[2rem] bg-border/70 sm:grid-cols-2 lg:grid-cols-3">
        {page.steps.map((step, i) => (
          <li
            key={`${step.title}-${i}`}
            className="relative min-h-[240px] bg-card p-8 md:min-h-[280px] md:p-10"
          >
            <span className="pointer-events-none absolute left-4 top-2 text-7xl font-semibold text-primary/[0.07] md:text-8xl">
              {toPersianDigits(String(i + 1).padStart(2, "0"))}
            </span>
            <p className="font-mono text-xs text-primary">
              {toPersianDigits(String(i + 1).padStart(2, "0"))}
            </p>
            <h2 className="relative mt-10 text-2xl font-semibold tracking-tight">
              {step.title}
            </h2>
            <p className="relative mt-4 text-sm leading-7 text-muted-foreground md:text-base md:leading-8">
              {step.text}
            </p>
          </li>
        ))}
      </ol>

      <div className="mt-14 flex flex-wrap items-center gap-6">
        <Link
          href="/shop"
          className="inline-flex items-center gap-2 rounded-full bg-primary px-7 py-3 text-sm font-medium text-white transition-colors hover:bg-primary/90"
        >
          شروع از فروشگاه
          <ArrowUpLeft className="size-4" />
        </Link>
        <Link href="/faq" className="text-sm text-muted-foreground hover:text-foreground">
          سوالات متداول
        </Link>
        <Link href="/contact" className="text-sm text-muted-foreground hover:text-foreground">
          تماس با پشتیبانی
        </Link>
      </div>
    </InfoPageLayout>
  );
}
