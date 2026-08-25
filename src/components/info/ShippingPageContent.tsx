"use client";

import Link from "next/link";
import { ArrowUpLeft } from "lucide-react";
import { InfoPageLayout } from "@/components/info/InfoPageLayout";
import { useSiteSettings } from "@/context/SiteSettingsContext";
import { shippingMethods as fallbackMethods } from "@/data/user";
import { formatPrice, toPersianDigits } from "@/lib/format";
import { cn } from "@/lib/utils";

export function ShippingPageContent() {
  const { settings } = useSiteSettings();
  const page = settings?.infoPages?.shipping;
  const methods = page?.methods?.length
    ? page.methods
    : fallbackMethods.map((m) => ({
        id: m.id,
        name: m.name,
        price: m.price,
        duration: m.duration,
        minOrder: m.minOrder ?? 0,
      }));

  return (
    <InfoPageLayout
      title={page?.title ?? "روش‌های ارسال"}
      description={
        page?.description ??
        "از پیک فوری تا ارسال رایگان؛ زمان و هزینه قبل از پرداخت مشخص است."
      }
    >
      <div className="grid gap-4 md:grid-cols-3 md:gap-5">
        {methods.map((method, i) => {
          const featured = method.price === 0;
          return (
            <article
              key={method.id}
              className={cn(
                "relative flex min-h-[280px] flex-col justify-between overflow-hidden rounded-[2rem] p-8 md:min-h-[340px] md:p-10",
                featured
                  ? "bg-[#072833] text-white md:col-span-1"
                  : "border border-border/60 bg-card"
              )}
            >
              {featured && <div className="info-grain absolute inset-0 opacity-20" />}
              <div className="relative">
                <span
                  className={cn(
                    "font-mono text-xs",
                    featured ? "text-white/45" : "text-primary"
                  )}
                >
                  {toPersianDigits(String(i + 1).padStart(2, "0"))}
                </span>
                <h2 className="mt-8 text-2xl font-semibold tracking-tight md:text-3xl">
                  {method.name}
                </h2>
                <p
                  className={cn(
                    "mt-3 text-sm",
                    featured ? "text-white/60" : "text-muted-foreground"
                  )}
                >
                  {method.duration}
                </p>
              </div>
              <div className="relative mt-10">
                <p className="text-[11px] tracking-[0.22em] opacity-60">هزینه</p>
                <p className="mt-2 text-3xl font-semibold tracking-tight">
                  {method.price === 0 ? "رایگان" : formatPrice(method.price)}
                </p>
                {method.minOrder ? (
                  <p
                    className={cn(
                      "mt-2 text-sm",
                      featured ? "text-white/55" : "text-muted-foreground"
                    )}
                  >
                    برای سفارش‌های بالای {formatPrice(method.minOrder)}
                  </p>
                ) : null}
              </div>
            </article>
          );
        })}
      </div>

      <div className="mt-16 grid gap-8 border-t border-foreground/10 pt-12 md:grid-cols-2 md:gap-16">
        <p className="text-lg leading-9 text-muted-foreground">
          {page?.note ??
            "زمان دقیق تحویل به شهر مقصد و ساعت ثبت سفارش بستگی دارد."}
        </p>
        <p className="text-lg leading-9 text-muted-foreground">
          بسته‌بندی تجهیزات پزشکی استاندارد است. در صورت آسیب حمل، طبق{" "}
          <Link
            href="/rules"
            className="inline-flex items-center gap-1 font-medium text-foreground"
          >
            شرایط بازگشت کالا
            <ArrowUpLeft className="size-4" />
          </Link>{" "}
          اقدام کنید.
        </p>
      </div>
    </InfoPageLayout>
  );
}
