"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  User,
  Package,
  Heart,
  MapPin,
  Wallet,
  Bell,
  Settings,
  ChevronRight,
  LogOut,
} from "lucide-react";
import { useUser } from "@/context/UserContext";
import { cn } from "@/lib/utils";
import { formatPrice } from "@/lib/format";

const menuItems = [
  { href: "/account", label: "اطلاعات حساب", icon: User, exact: true },
  { href: "/account/orders", label: "سفارش‌ها", icon: Package },
  { href: "/account/favorites", label: "علاقه‌مندی‌ها", icon: Heart },
  { href: "/account/addresses", label: "آدرس‌ها", icon: MapPin },
  { href: "/account/wallet", label: "کیف پول", icon: Wallet },
  { href: "/account/notifications", label: "اعلان‌ها", icon: Bell },
  { href: "/account/settings", label: "تنظیمات", icon: Settings },
];

function MobileSubpageHeader({ title }: { title?: string }) {
  const pathname = usePathname();
  const current = menuItems.find((item) =>
    item.exact ? pathname === item.href : pathname.startsWith(item.href) && item.href !== "/account"
  );

  if (pathname === "/account") return null;

  return (
    <div className="mb-4 flex items-center gap-3 lg:hidden">
      <Link
        href="/account"
        className="flex size-9 shrink-0 items-center justify-center rounded-xl border border-border/50 bg-card"
        aria-label="بازگشت"
      >
        <ChevronRight className="size-5" />
      </Link>
      <h1 className="text-base font-bold">{title ?? current?.label}</h1>
    </div>
  );
}

export function AccountLayout({
  children,
  title,
}: {
  children: React.ReactNode;
  title?: string;
}) {
  const pathname = usePathname();
  const { profile, walletBalance, notifications, isAuthenticated, logout } = useUser();
  const unreadCount = notifications.filter((n) => !n.read).length;

  if (!isAuthenticated) {
    return (
      <div className="container mx-auto px-4 py-16 text-center">
        <h1 className="mb-3 text-xl font-bold">ورود به حساب</h1>
        <p className="mb-6 text-sm text-muted-foreground">
          برای مشاهده حساب کاربری با شماره موبایل وارد شوید.
        </p>
        <Link
          href="/login?next=/account"
          className="inline-flex h-11 items-center rounded-xl bg-primary px-6 text-sm font-medium text-white"
        >
          ورود / ثبت‌نام
        </Link>
      </div>
    );
  }

  return (
    <div className="container mx-auto min-w-0 px-4 py-4 pb-24 sm:py-6 md:py-10 md:pb-10">
      {/* Mobile profile header — only on account root */}
      {pathname === "/account" && (
        <div className="mb-5 rounded-2xl border border-border/50 bg-gradient-to-bl from-primary/10 to-teal-500/5 p-4 sm:p-5 lg:hidden">
          <div className="flex items-center gap-3 sm:gap-4">
            <div className="flex size-12 shrink-0 items-center justify-center rounded-full bg-primary text-lg font-bold text-white sm:size-14 sm:text-xl">
              {profile.name.charAt(0)}
            </div>
            <div className="min-w-0">
              <h1 className="truncate font-bold">{profile.name}</h1>
              <p className="truncate text-sm text-muted-foreground">{profile.phone}</p>
            </div>
          </div>
          <div className="mt-3 flex items-center justify-between rounded-xl bg-background/80 p-3 sm:mt-4">
            <span className="text-sm text-muted-foreground">اعتبار کیف پول</span>
            <span className="font-bold text-primary">{formatPrice(walletBalance)}</span>
          </div>
        </div>
      )}

      <MobileSubpageHeader title={title} />

      <div className="grid min-w-0 gap-4 lg:grid-cols-[260px_1fr] lg:gap-6 xl:grid-cols-[280px_1fr]">
        {/* Desktop sidebar */}
        <aside className="hidden lg:block">
          <div className="sticky top-24 rounded-2xl border border-border/50 bg-card p-5">
            <div className="mb-6 flex items-center gap-3 border-b border-border pb-5">
              <div className="flex size-12 shrink-0 items-center justify-center rounded-full bg-primary text-lg font-bold text-white">
                {profile.name.charAt(0)}
              </div>
              <div className="min-w-0">
                <p className="truncate font-semibold">{profile.name}</p>
                <p className="truncate text-xs text-muted-foreground">{profile.email}</p>
              </div>
            </div>
            <nav className="space-y-1">
              {menuItems.map((item) => {
                const isActive = item.exact
                  ? pathname === item.href
                  : pathname.startsWith(item.href);
                const Icon = item.icon;
                const badge = item.href === "/account/notifications" && unreadCount > 0;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={cn(
                      "flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm transition-colors",
                      isActive
                        ? "bg-primary/10 font-medium text-primary"
                        : "text-muted-foreground hover:bg-muted hover:text-foreground"
                    )}
                  >
                    <Icon className="size-4 shrink-0" />
                    <span className="flex-1">{item.label}</span>
                    {badge && (
                      <span className="flex size-5 items-center justify-center rounded-full bg-primary text-[10px] font-bold text-white">
                        {unreadCount}
                      </span>
                    )}
                  </Link>
                );
              })}
              <button
                type="button"
                onClick={logout}
                className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm text-destructive hover:bg-red-50"
              >
                <LogOut className="size-4" />
                خروج
              </button>
            </nav>
          </div>
        </aside>

        {/* Mobile menu list on account root */}
        {pathname === "/account" && (
          <div className="space-y-2 lg:hidden">
            {menuItems.slice(1).map((item) => {
              const Icon = item.icon;
              const badge = item.href === "/account/notifications" && unreadCount > 0;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className="flex items-center justify-between rounded-2xl border border-border/50 bg-card p-3.5 sm:p-4"
                >
                  <div className="flex items-center gap-3">
                    <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
                      <Icon className="size-5" />
                    </div>
                    <span className="text-sm font-medium">{item.label}</span>
                    {badge && (
                      <span className="flex size-5 items-center justify-center rounded-full bg-primary text-[10px] font-bold text-white">
                        {unreadCount}
                      </span>
                    )}
                  </div>
                  <ChevronRight className="size-4 rotate-180 text-muted-foreground" />
                </Link>
              );
            })}
          </div>
        )}

        <div className={cn("min-w-0", pathname === "/account" && "hidden lg:block")}>
          {children}
        </div>
      </div>
    </div>
  );
}
