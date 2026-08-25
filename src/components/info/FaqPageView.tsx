"use client";

import { InfoPageLayout } from "@/components/info/InfoPageLayout";
import { FaqList } from "@/components/info/FaqList";
import { useSiteSettings } from "@/context/SiteSettingsContext";

export function FaqPageView() {
  const { settings } = useSiteSettings();
  const page = settings?.infoPages?.faq;

  return (
    <InfoPageLayout
      title={page?.title ?? "سوالات متداول"}
      description={
        page?.description ??
        "پاسخ کوتاه به پرسش‌هایی که قبل از خرید و بعد از تحویل بیشتر پرسیده می‌شود."
      }
    >
      <FaqList />
    </InfoPageLayout>
  );
}
