"use client";

import Link from "next/link";
import { ContactForm } from "@/components/info/ContactForm";
import { useSiteSettings } from "@/context/SiteSettingsContext";
import { siteContact as fallback } from "@/data/info";
import { ArrowUpLeft, Clock, Mail, MapPin } from "lucide-react";

export function ContactPageContent() {
  const { settings } = useSiteSettings();
  const siteContact = settings?.contact ?? fallback;

  return (
    <div className="grid gap-12 lg:grid-cols-[1.05fr_0.95fr] lg:gap-20">
      <div>
        <p className="text-[11px] tracking-[0.28em] text-muted-foreground">خط مستقیم</p>
        <a
          href={`tel:${siteContact.phoneTel}`}
          className="mt-3 block text-[clamp(2rem,5vw,3.75rem)] font-semibold leading-none tracking-tight"
          dir="ltr"
        >
          {siteContact.phone}
        </a>
        <p className="mt-4 max-w-sm text-muted-foreground">{siteContact.hours}</p>

        <div className="mt-10 grid gap-px overflow-hidden rounded-3xl bg-border/70 sm:grid-cols-2">
          <a
            href={`mailto:${siteContact.email}`}
            className="group flex min-h-[160px] flex-col justify-between bg-card p-6 transition-colors hover:bg-accent"
          >
            <Mail className="size-5 text-primary" />
            <div>
              <p className="text-[11px] tracking-[0.2em] text-muted-foreground">ایمیل</p>
              <p className="mt-2 break-all text-lg font-medium" dir="ltr">
                {siteContact.email}
              </p>
            </div>
          </a>
          <div className="flex min-h-[160px] flex-col justify-between bg-card p-6">
            <Clock className="size-5 text-primary" />
            <div>
              <p className="text-[11px] tracking-[0.2em] text-muted-foreground">پاسخگویی</p>
              <p className="mt-2 text-lg font-medium">{siteContact.hours}</p>
            </div>
          </div>
          <div className="flex min-h-[180px] flex-col justify-between bg-card p-6 sm:col-span-2">
            <MapPin className="size-5 text-primary" />
            <div className="mt-8 grid gap-6 sm:grid-cols-2">
              <div>
                <p className="text-[11px] tracking-[0.2em] text-muted-foreground">دفتر</p>
                <p className="mt-2 text-lg font-medium">{siteContact.office}</p>
              </div>
              <div>
                <p className="text-[11px] tracking-[0.2em] text-muted-foreground">انبار</p>
                <p className="mt-2 text-lg font-medium">{siteContact.warehouse}</p>
              </div>
            </div>
          </div>
        </div>

        <Link
          href="/faq"
          className="mt-8 inline-flex items-center gap-2 text-sm text-muted-foreground transition-colors hover:text-foreground"
        >
          قبل از پیام، سوالات متداول را ببینید
          <ArrowUpLeft className="size-4" />
        </Link>
      </div>

      <div className="relative overflow-hidden rounded-[2rem] bg-[#072833] p-6 text-white sm:p-10">
        <div className="absolute -left-16 top-0 size-56 rounded-full bg-primary/40 blur-3xl" />
        <div className="info-grain absolute inset-0 opacity-20" />
        <div className="relative">
          <p className="text-[11px] tracking-[0.28em] text-white/50">فرم پیام</p>
          <h2 className="mt-3 text-3xl font-semibold tracking-tight">بنویسید، پاسخ می‌دهیم</h2>
          <p className="mt-2 mb-8 text-sm leading-7 text-white/65">
            نام و شماره تماس کافی است. معمولاً در همان ساعات کاری جواب می‌دهیم.
          </p>
          <div className="[&_button]:bg-white [&_button]:text-[#072833] [&_button]:hover:bg-white/90 [&_input]:border-white/25 [&_input]:text-white [&_input]:placeholder:text-white/35 [&_label]:text-white/45 [&_textarea]:border-white/25 [&_textarea]:text-white [&_textarea]:placeholder:text-white/35">
            <ContactForm />
          </div>
        </div>
      </div>
    </div>
  );
}
