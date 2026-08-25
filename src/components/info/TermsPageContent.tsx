"use client";

import { InfoPageLayout } from "@/components/info/InfoPageLayout";
import { useSiteSettings } from "@/context/SiteSettingsContext";
import { toPersianDigits } from "@/lib/format";

const fallback = {
  title: "قوانین و مقررات",
  description: "استفاده از وب‌سایت آریا مدیکال به معنای پذیرش این شرایط است.",
  articles: [
    {
      title: "ثبت سفارش",
      text: "اطلاعات واردشده باید صحیح باشد. مسئولیت شماره تماس و آدرس با خریدار است.",
    },
    {
      title: "قیمت و موجودی",
      text: "قیمت‌ها ممکن است تغییر کنند. سفارش پس از پرداخت موفق ثبت می‌شود.",
    },
  ],
};

export function TermsPageContent() {
  const { settings } = useSiteSettings();
  const page = settings?.infoPages?.terms ?? fallback;

  return (
    <InfoPageLayout title={page.title} description={page.description}>
      <div className="mx-auto max-w-4xl">
        {page.articles.map((article, i) => (
          <article
            key={`${article.title}-${i}`}
            className="grid gap-4 border-t border-foreground/10 py-10 md:grid-cols-[120px_1fr] md:gap-12 md:py-14"
          >
            <span className="font-mono text-sm text-primary md:text-base">
              {toPersianDigits(String(i + 1).padStart(2, "0"))}
            </span>
            <div>
              <h2 className="text-2xl font-semibold tracking-tight md:text-3xl">
                {article.title}
              </h2>
              <p className="mt-4 max-w-2xl text-base leading-8 text-muted-foreground md:text-lg md:leading-9">
                {article.text}
              </p>
            </div>
          </article>
        ))}
        <div className="border-t border-foreground/10" />
      </div>
    </InfoPageLayout>
  );
}
