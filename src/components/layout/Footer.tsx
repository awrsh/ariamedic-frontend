"use client";

import Link from "next/link";
import { Phone, Mail, MapPin } from "lucide-react";
import { infoNav } from "@/data/info";
import { useSiteSettings } from "@/context/SiteSettingsContext";

export function Footer() {
  const { settings } = useSiteSettings();
  const contact = settings?.contact;

  return (
    <footer className="border-t border-border bg-muted/30 pb-24 md:pb-8">
      <div className="container mx-auto px-4 py-8 md:py-10">
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
          <div>
            <div className="mb-4 flex items-center gap-2">
              <div className="flex size-10 items-center justify-center rounded-xl bg-primary text-primary-foreground">
                <span className="text-lg font-bold">آ</span>
              </div>
              <div>
                <span className="font-bold">آریا مدیکال</span>
                <p className="text-xs text-muted-foreground">تجهیزات پزشکی و سلامت</p>
              </div>
            </div>
            <p className="text-sm leading-relaxed text-muted-foreground">
              فروشگاه تخصصی تجهیزات پزشکی، محصولات مراقبتی و سلامت با ضمانت اصالت و پشتیبانی حرفه‌ای.
            </p>
          </div>

          <div>
            <h4 className="mb-4 font-semibold">دسترسی سریع</h4>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li>
                <Link href="/shop" className="hover:text-primary">
                  فروشگاه
                </Link>
              </li>
              <li>
                <Link href="/categories" className="hover:text-primary">
                  دسته‌بندی‌ها
                </Link>
              </li>
              <li>
                <Link href="/how-to-order" className="hover:text-primary">
                  نحوه سفارش
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="mb-4 font-semibold">اطلاعات</h4>
            <ul className="space-y-2 text-sm text-muted-foreground">
              {infoNav.map((item) => (
                <li key={item.href}>
                  <Link href={item.href} className="hover:text-primary">
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h4 className="mb-4 font-semibold">تماس با ما</h4>
            <ul className="space-y-3 text-sm text-muted-foreground">
              {contact && (
                <>
                  <li className="flex items-center gap-2">
                    <Phone className="size-4 shrink-0" />
                    <a href={`tel:${contact.phoneTel}`} dir="ltr">
                      {contact.phone}
                    </a>
                  </li>
                  <li className="flex items-center gap-2">
                    <Mail className="size-4 shrink-0" />
                    <a href={`mailto:${contact.email}`}>{contact.email}</a>
                  </li>
                  <li className="flex items-start gap-2">
                    <MapPin className="mt-0.5 size-4 shrink-0" />
                    {contact.office}
                  </li>
                </>
              )}
            </ul>
          </div>
        </div>

        <div className="mt-8 border-t border-border pt-6 text-center text-xs text-muted-foreground">
          © ۱۴۰۴ آریا مدیکال. تمامی حقوق محفوظ است.
        </div>
      </div>
    </footer>
  );
}
