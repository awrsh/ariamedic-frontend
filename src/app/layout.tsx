import type { Metadata } from "next";
import { Vazirmatn } from "next/font/google";
import "./globals.css";
import { Providers } from "@/components/Providers";
import { StorefrontChrome } from "@/components/layout/StorefrontChrome";

const vazirmatn = Vazirmatn({
  subsets: ["arabic"],
  variable: "--font-vazirmatn",
  display: "swap",
});

export const metadata: Metadata = {
  title: "آریا مدیکال | فروشگاه تجهیزات پزشکی و محصولات سلامت",
  description:
    "خرید آنلاین تجهیزات پزشکی، فشارسنج، گلوکومتر، تب‌سنج و محصولات مراقبتی با ضمانت اصالت و ارسال سریع",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="fa" dir="rtl" className={`${vazirmatn.variable} h-full`}>
      <body className="min-h-full flex flex-col antialiased">
        <Providers>
          <StorefrontChrome>{children}</StorefrontChrome>
        </Providers>
      </body>
    </html>
  );
}
