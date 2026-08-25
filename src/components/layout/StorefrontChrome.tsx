"use client";

import { usePathname } from "next/navigation";
import { Header } from "@/components/layout/Header";
import { TopBanner } from "@/components/layout/TopBanner";
import { Footer } from "@/components/layout/Footer";
import { BottomNavigation } from "@/components/layout/BottomNavigation";
import { BackToTop } from "@/components/ui/BackToTop";
import { ScrollProgress } from "@/components/ui/ScrollProgress";

export function StorefrontChrome({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const isAdmin = pathname.startsWith("/admin");
  const isAuthScreen = pathname === "/login" || pathname.startsWith("/login/");

  if (isAdmin || isAuthScreen) {
    return <>{children}</>;
  }

  return (
    <>
      <ScrollProgress />
      <TopBanner />
      <Header />
      <main className="flex-1 w-full min-w-0 overflow-x-clip">{children}</main>
      <Footer />
      <BottomNavigation />
      <BackToTop />
    </>
  );
}
