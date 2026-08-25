"use client";

import { InfoPageLayout } from "@/components/info/InfoPageLayout";
import { useSiteSettings } from "@/context/SiteSettingsContext";
import { toPersianDigits } from "@/lib/format";

const fallback = {
  title: "شرایط بازگشت کالا",
  description: "قوانین مرجوعی، تعویض و بازگشت وجه بعد از تحویل سفارش.",
  days: "۷",
  intro:
    "در صورت مغایرت یا ایراد فنی می‌توانید درخواست بازگشت ثبت کنید.",
  conditions: [
    "بسته‌بندی اولیه سالم باشد",
    "کارت گارانتی و لوازم جانبی همراه کالا باشد",
    "آثار استفاده غیرمتعارف یا آسیب فیزیکی وجود نداشته باشد",
  ],
  shippingNote:
    "اگر ایراد از سمت فروشگاه یا حمل باشد، هزینه با ماست. در انصراف خریدار، ارسال به عهده مشتری است.",
  refundNote: "تا ۷۲ ساعت کاری",
};

export function RulesPageContent() {
  const { settings } = useSiteSettings();
  const page = settings?.infoPages?.rules ?? fallback;

  return (
    <InfoPageLayout title={page.title} description={page.description}>
      <div className="grid gap-6 lg:grid-cols-12">
        <div className="relative overflow-hidden rounded-[2rem] bg-[#072833] p-8 text-white sm:p-12 lg:col-span-5">
          <div className="info-grain absolute inset-0 opacity-20" />
          <div className="relative">
            <p className="text-[11px] tracking-[0.28em] text-white/45">مهلت</p>
            <p className="mt-6 text-[7rem] font-semibold leading-none tracking-tight sm:text-[8.5rem]">
              {page.days}
            </p>
            <p className="mt-2 text-2xl font-medium">روز بعد از تحویل</p>
            <p className="mt-6 max-w-sm text-sm leading-7 text-white/65">
              {page.intro}
            </p>
          </div>
        </div>

        <div className="grid gap-6 sm:grid-cols-2 lg:col-span-7">
          <div className="rounded-[2rem] border border-border/60 bg-card p-8">
            <p className="text-[11px] tracking-[0.22em] text-muted-foreground">
              شرایط کالا
            </p>
            <ul className="mt-8 space-y-5">
              {page.conditions.map((item, i) => (
                <li key={item} className="flex gap-4 text-base leading-7">
                  <span className="font-mono text-xs text-primary">
                    {toPersianDigits(String(i + 1).padStart(2, "0"))}
                  </span>
                  {item}
                </li>
              ))}
            </ul>
          </div>
          <div className="flex flex-col justify-between rounded-[2rem] bg-accent p-8">
            <div>
              <p className="text-[11px] tracking-[0.22em] text-primary">
                هزینه ارسال مرجوعی
              </p>
              <p className="mt-6 text-lg leading-8">{page.shippingNote}</p>
            </div>
            <div className="mt-10 border-t border-primary/15 pt-6">
              <p className="text-[11px] tracking-[0.22em] text-primary">
                بازگشت وجه
              </p>
              <p className="mt-3 text-2xl font-semibold tracking-tight">
                {page.refundNote}
              </p>
            </div>
          </div>
        </div>
      </div>
    </InfoPageLayout>
  );
}
