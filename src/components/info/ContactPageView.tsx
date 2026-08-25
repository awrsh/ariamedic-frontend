"use client";

import { InfoPageLayout } from "@/components/info/InfoPageLayout";
import { ContactPageContent } from "@/components/info/ContactPageContent";
import { useSiteSettings } from "@/context/SiteSettingsContext";

export function ContactPageView() {
  const { settings } = useSiteSettings();
  const page = settings?.infoPages?.contact;

  return (
    <InfoPageLayout
      title={page?.title ?? "تماس با ما"}
      description={
        page?.description ??
        "برای مشاوره خرید، پیگیری سفارش یا سوالات تخصصی، مستقیم با تیم پشتیبانی صحبت کنید."
      }
    >
      <ContactPageContent />
    </InfoPageLayout>
  );
}
