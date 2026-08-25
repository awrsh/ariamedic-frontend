"use client";

import Link from "next/link";
import { useState } from "react";
import { motion, AnimatePresence, useScroll, useMotionValueEvent } from "framer-motion";
import { Heart, Menu, Search, ShoppingCart, User, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { useCart } from "@/context/CartContext";
import { useUser } from "@/context/UserContext";
import { toPersianDigits } from "@/lib/format";
import { InfoSubnav } from "@/components/info/InfoSubnav";
import { SearchBar } from "./SearchBar";
import { MegaMenu, HeaderNavLinks } from "./MegaMenu";

export function Header() {
  const { itemCount } = useCart();
  const { isAuthenticated, isAdmin } = useUser();
  const [menuOpen, setMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const { scrollY } = useScroll();

  useMotionValueEvent(scrollY, "change", (latest) => {
    const prev = scrollY.getPrevious() ?? 0;
    setScrolled(latest > 8);
    if (latest < 60) {
      setHidden(false);
      return;
    }
    setHidden(latest > prev);
  });

  return (
    <>
      <motion.header
        initial={{ y: 0 }}
        animate={{ y: hidden ? "-100%" : 0 }}
        transition={{ type: "spring", stiffness: 400, damping: 35 }}
        className={cn(
          "sticky top-0 z-50 overflow-visible transition-[background,box-shadow,border-color] duration-300",
          scrolled
            ? "border-b border-border/40 bg-white/90 shadow-sm shadow-black/[0.03] backdrop-blur-xl"
            : "border-b border-border/30 bg-white/80 backdrop-blur-md"
        )}
      >
        <div className="container mx-auto flex h-12 min-w-0 items-center gap-2 px-3 sm:px-4 md:h-14 md:gap-3">
          <button
            onClick={() => setMenuOpen(true)}
            className="rounded-lg p-1.5 text-muted-foreground transition-colors hover:bg-muted/80 hover:text-foreground lg:hidden"
            aria-label="منو"
          >
            <Menu className="size-5" />
          </button>

          <Link href="/" className="flex shrink-0 items-center gap-1.5">
            <div className="flex size-7 items-center justify-center rounded-lg bg-primary text-primary-foreground md:size-8">
              <span className="text-xs font-bold md:text-sm">آ</span>
            </div>
            <span className="max-w-[6.5rem] truncate text-sm font-bold text-foreground sm:max-w-none">
              آریا مدیکال
            </span>
          </Link>

          <MegaMenu />
          <HeaderNavLinks className="hidden xl:flex" />

          <div className="mr-auto flex min-w-0 flex-1 items-center justify-end gap-1.5 md:gap-2">
            <div className="hidden w-full max-w-[18rem] lg:block xl:max-w-sm">
              <SearchBar compact />
            </div>
            <nav className="flex shrink-0 items-center">
              <button
                onClick={() => setSearchOpen((v) => !v)}
                className="rounded-lg p-1.5 text-muted-foreground transition-colors hover:bg-muted/80 hover:text-foreground lg:hidden"
                aria-label="جستجو"
              >
                <Search className="size-5" />
              </button>
              {isAuthenticated ? (
                <Link
                  href="/account"
                  className="hidden rounded-lg p-1.5 text-muted-foreground transition-colors hover:bg-muted/80 hover:text-foreground sm:block"
                  aria-label="حساب کاربری"
                >
                  <User className="size-5" />
                </Link>
              ) : (
                <Link
                  href="/login"
                  className="hidden rounded-lg p-1.5 text-muted-foreground transition-colors hover:bg-muted/80 hover:text-foreground sm:block"
                  aria-label="ورود"
                >
                  <User className="size-5" />
                </Link>
              )}
              {isAdmin && (
                <Link
                  href="/admin"
                  className="hidden rounded-lg px-2 py-1 text-xs font-medium text-primary hover:bg-primary/10 xl:inline-flex"
                >
                  پنل ادمین
                </Link>
              )}
              <Link
                href="/account/favorites"
                className="hidden rounded-lg p-1.5 text-muted-foreground transition-colors hover:bg-muted/80 hover:text-foreground xl:block"
                aria-label="علاقه‌مندی‌ها"
              >
                <Heart className="size-5" />
              </Link>
              <Link
                href="/cart"
                className="relative rounded-lg p-1.5 text-muted-foreground transition-colors hover:bg-muted/80 hover:text-foreground"
                aria-label="سبد خرید"
              >
                <ShoppingCart className="size-5" />
                <AnimatePresence>
                  {itemCount > 0 && (
                    <motion.span
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      exit={{ scale: 0 }}
                      className="absolute top-0 right-0 flex size-4 items-center justify-center rounded-full bg-primary text-[9px] font-bold text-white"
                    >
                      {toPersianDigits(itemCount > 9 ? "۹+" : itemCount)}
                    </motion.span>
                  )}
                </AnimatePresence>
              </Link>
            </nav>
          </div>
        </div>

        <AnimatePresence>
          {searchOpen && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="overflow-hidden border-t border-border/40 lg:hidden"
            >
              <div className="container mx-auto px-3 py-2">
                <SearchBar compact />
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        <InfoSubnav />
      </motion.header>

      <AnimatePresence>
        {menuOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-[70] bg-black/40 backdrop-blur-sm lg:hidden"
              onClick={() => setMenuOpen(false)}
            />
            <motion.div
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={{ type: "spring", damping: 32, stiffness: 320 }}
              className="fixed top-0 right-0 bottom-0 z-[70] flex w-[min(20rem,100vw)] flex-col bg-background shadow-2xl lg:hidden"
            >
              <div className="flex shrink-0 items-center justify-between border-b border-border/50 p-3">
                <span className="font-bold">منو</span>
                <button
                  onClick={() => setMenuOpen(false)}
                  className="rounded-lg p-2 hover:bg-muted"
                  aria-label="بستن منو"
                >
                  <X className="size-5" />
                </button>
              </div>

              <div
                className="min-h-0 flex-1 overflow-y-auto overscroll-contain p-3"
                style={{
                  paddingBottom: "calc(5.5rem + env(safe-area-inset-bottom))",
                }}
              >
                <nav className="mb-3 space-y-0.5">
                  {[
                    { href: "/", label: "خانه" },
                    { href: "/shop", label: "فروشگاه" },
                    { href: "/compare", label: "مقایسه" },
                    { href: "/account", label: "حساب کاربری" },
                    ...(isAdmin ? [{ href: "/admin", label: "پنل ادمین" }] : []),
                    { href: "/account/orders", label: "پیگیری سفارش" },
                    { href: "/about", label: "درباره ما" },
                    { href: "/contact", label: "تماس با ما" },
                    { href: "/faq", label: "سوالات متداول" },
                    { href: "/shipping", label: "روش‌های ارسال" },
                    { href: "/how-to-order", label: "نحوه سفارش" },
                    { href: "/terms", label: "قوانین و مقررات" },
                    { href: "/rules", label: "شرایط بازگشت کالا" },
                  ].map((link) => (
                    <Link
                      key={link.href}
                      href={link.href}
                      onClick={() => setMenuOpen(false)}
                      className="block rounded-lg px-3 py-2 text-sm transition-colors hover:bg-muted"
                    >
                      {link.label}
                    </Link>
                  ))}
                </nav>

                <div className="border-t border-border/50 pt-3">
                  <MegaMenu variant="mobile" onNavigate={() => setMenuOpen(false)} />
                </div>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  );
}
