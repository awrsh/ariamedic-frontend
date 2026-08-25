"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useCallback, useEffect, useMemo, useState } from "react";
import {
  Bell,
  LogOut,
  Menu,
  PanelLeftClose,
  PanelLeftOpen,
  Store,
  X,
} from "lucide-react";
import { useUser } from "@/context/UserContext";
import { api } from "@/lib/api";
import {
  ADMIN_NAV,
  canAccessAdminPath,
  resolveAdminPermissions,
} from "@/lib/admin-nav";
import { formatNumber } from "@/lib/format";
import { cn } from "@/lib/utils";

const SIDEBAR_KEY = "medical-aria-admin-sidebar";

type NotificationItem = {
  id: string;
  type: string;
  title: string;
  message: string;
  href: string;
  read: boolean;
  createdAt: string;
};

type Summary = {
  unreadCount: number;
  byHref: Record<string, number>;
};

function SidebarTooltip({
  label,
  show,
}: {
  label: string;
  show: boolean;
}) {
  if (!show) return null;
  return (
    <span
      className={cn(
        "pointer-events-none absolute top-1/2 z-50 -translate-y-1/2 whitespace-nowrap rounded-md bg-foreground px-2.5 py-1.5 text-xs font-medium text-background shadow-lg",
        "right-full me-2",
        "opacity-0 -translate-x-1 transition-all duration-150",
        "group-hover:opacity-100 group-hover:translate-x-0",
        "group-focus-visible:opacity-100 group-focus-visible:translate-x-0"
      )}
    >
      {label}
      <span className="absolute top-1/2 left-full -translate-y-1/2 border-4 border-transparent border-r-0 border-l-foreground" />
    </span>
  );
}

function NavBadge({ count }: { count: number }) {
  if (count <= 0) return null;
  return (
    <span className="ms-auto inline-flex min-w-5 items-center justify-center rounded-full bg-destructive px-1.5 py-0.5 text-[10px] font-semibold text-white">
      {formatNumber(count > 99 ? 99 : count)}
      {count > 99 ? "+" : ""}
    </span>
  );
}

export function AdminShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { authReady, isAuthenticated, isAdmin, logout, profile, authUser } =
    useUser();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(false);
  const [summary, setSummary] = useState<Summary>({ unreadCount: 0, byHref: {} });
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [bellOpen, setBellOpen] = useState(false);

  const permissions = useMemo(
    () =>
      resolveAdminPermissions(
        authUser?.role ?? "USER",
        authUser?.permissions ?? []
      ),
    [authUser]
  );

  const nav = useMemo(
    () => ADMIN_NAV.filter((item) => permissions.includes(item.href)),
    [permissions]
  );

  const refreshNotifications = useCallback(async () => {
    try {
      const [nextSummary, list] = await Promise.all([
        api<Summary>("/admin/notifications/summary"),
        api<NotificationItem[]>("/admin/notifications"),
      ]);
      setSummary(nextSummary);
      setNotifications(list);
    } catch {
      /* ignore */
    }
  }, []);

  useEffect(() => {
    try {
      setCollapsed(localStorage.getItem(SIDEBAR_KEY) === "1");
    } catch {
      /* ignore */
    }
  }, []);

  useEffect(() => {
    if (!authReady) return;
    if (!isAuthenticated) {
      router.replace(`/login?next=${encodeURIComponent(pathname || "/admin")}`);
      return;
    }
    if (!isAdmin) {
      router.replace("/");
      return;
    }
    if (permissions.length > 0 && !canAccessAdminPath(pathname, permissions)) {
      router.replace(permissions[0] as string);
    }
  }, [
    authReady,
    isAuthenticated,
    isAdmin,
    router,
    pathname,
    permissions,
  ]);

  useEffect(() => {
    setMobileOpen(false);
    setBellOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!isAdmin) return;
    void refreshNotifications();
    const timer = window.setInterval(() => void refreshNotifications(), 20000);
    return () => window.clearInterval(timer);
  }, [isAdmin, refreshNotifications]);

  useEffect(() => {
    if (!isAdmin || !pathname.startsWith("/admin")) return;
    const match = ADMIN_NAV.find((item) =>
      item.exact ? pathname === item.href : pathname.startsWith(item.href)
    );
    if (!match || match.href === "/admin") return;
    if ((summary.byHref[match.href] ?? 0) > 0) {
      void api(
        `/admin/notifications/read-href?href=${encodeURIComponent(match.href)}`,
        { method: "PATCH" }
      ).then(() => refreshNotifications());
    }
  }, [pathname, isAdmin, summary.byHref, refreshNotifications]);

  const badgeFor = useMemo(() => {
    return (href: string) => summary.byHref[href] ?? 0;
  }, [summary.byHref]);

  const toggleCollapsed = () => {
    setCollapsed((prev) => {
      const next = !prev;
      try {
        localStorage.setItem(SIDEBAR_KEY, next ? "1" : "0");
      } catch {
        /* ignore */
      }
      return next;
    });
  };

  if (!authReady || !isAdmin) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background text-sm text-muted-foreground">
        در حال بررسی دسترسی...
      </div>
    );
  }

  const NavLinks = ({
    onNavigate,
    compact,
  }: {
    onNavigate?: () => void;
    compact?: boolean;
  }) => (
    <nav className="flex-1 space-y-0.5 overflow-y-auto p-2">
      {nav.map((item) => {
        const active = item.exact
          ? pathname === item.href
          : pathname.startsWith(item.href);
        const Icon = item.icon;
        const count = badgeFor(item.href);
        return (
          <Link
            key={item.href}
            href={item.href}
            onClick={onNavigate}
            title={compact ? undefined : item.label}
            className={cn(
              "group relative flex items-center gap-2.5 rounded-lg px-3 py-2.5 text-sm transition-colors",
              compact && "justify-center px-0",
              active
                ? "bg-primary/10 font-medium text-primary"
                : "text-muted-foreground hover:bg-muted hover:text-foreground"
            )}
          >
            <span className="relative">
              <Icon className="size-4 shrink-0" />
              {compact && count > 0 ? (
                <span className="absolute -top-1 -left-1 size-2 rounded-full bg-destructive" />
              ) : null}
            </span>
            {!compact && <span className="truncate">{item.label}</span>}
            {!compact && <NavBadge count={count} />}
            <SidebarTooltip label={item.label} show={Boolean(compact)} />
          </Link>
        );
      })}
    </nav>
  );

  const pageTitle =
    nav.find((item) =>
      item.exact ? pathname === item.href : pathname.startsWith(item.href)
    )?.label ??
    ADMIN_NAV.find((item) =>
      item.exact ? pathname === item.href : pathname.startsWith(item.href)
    )?.label ??
    "ادمین";

  return (
    <div className="min-h-screen bg-[#f7f8fa] text-foreground">
      <div className="flex min-h-screen w-full">
        <aside
          className={cn(
            "sticky top-0 hidden h-screen shrink-0 flex-col border-l border-border bg-white transition-[width] duration-200 md:flex",
            collapsed ? "w-[4.25rem]" : "w-60"
          )}
        >
          <div
            className={cn(
              "flex items-center border-b border-border",
              collapsed
                ? "justify-center px-2 py-3"
                : "justify-between gap-2 px-3 py-3"
            )}
          >
            {!collapsed && (
              <div className="min-w-0">
                <p className="truncate text-sm font-semibold">پنل ادمین</p>
                <p
                  className="mt-0.5 truncate text-xs text-muted-foreground"
                  dir="ltr"
                >
                  {profile.phone}
                </p>
              </div>
            )}
            <button
              type="button"
              onClick={toggleCollapsed}
              className="group relative rounded-lg p-2 text-muted-foreground hover:bg-muted hover:text-foreground"
              aria-label={collapsed ? "باز کردن منو" : "بستن منو"}
            >
              {collapsed ? (
                <PanelLeftOpen className="size-4" />
              ) : (
                <PanelLeftClose className="size-4" />
              )}
              <SidebarTooltip
                label={collapsed ? "باز کردن منو" : "بستن منو"}
                show
              />
            </button>
          </div>

          <NavLinks compact={collapsed} />

          <div className="space-y-0.5 border-t border-border p-2">
            <Link
              href="/"
              className={cn(
                "group relative flex items-center gap-2.5 rounded-lg px-3 py-2.5 text-sm text-muted-foreground hover:bg-muted hover:text-foreground",
                collapsed && "justify-center px-0"
              )}
            >
              <Store className="size-4 shrink-0" />
              {!collapsed && <span>فروشگاه</span>}
              <SidebarTooltip label="فروشگاه" show={collapsed} />
            </Link>
            <button
              type="button"
              onClick={() => {
                logout();
                router.replace("/");
              }}
              className={cn(
                "group relative flex w-full items-center gap-2.5 rounded-lg px-3 py-2.5 text-sm text-destructive hover:bg-red-50",
                collapsed && "justify-center px-0"
              )}
            >
              <LogOut className="size-4 shrink-0" />
              {!collapsed && <span>خروج</span>}
              <SidebarTooltip label="خروج" show={collapsed} />
            </button>
          </div>
        </aside>

        <div className="min-w-0 flex-1">
          <header className="sticky top-0 z-20 flex items-center justify-between border-b border-border bg-white/90 px-4 py-3 backdrop-blur md:px-6">
            <div className="flex items-center gap-2">
              <button
                type="button"
                className="rounded-lg border border-border p-2 text-muted-foreground md:hidden"
                onClick={() => setMobileOpen(true)}
                aria-label="منو"
              >
                <Menu className="size-5" />
              </button>
              <h1 className="text-sm font-semibold md:text-base">{pageTitle}</h1>
            </div>
            <div className="flex items-center gap-2">
              <div className="relative">
                <button
                  type="button"
                  onClick={() => setBellOpen((prev) => !prev)}
                  className="relative rounded-lg border border-border p-2 text-muted-foreground hover:bg-muted hover:text-foreground"
                  aria-label="اعلان‌ها"
                >
                  <Bell className="size-4" />
                  {summary.unreadCount > 0 ? (
                    <span className="absolute -top-1 -left-1 inline-flex min-w-4 items-center justify-center rounded-full bg-destructive px-1 text-[10px] font-semibold text-white">
                      {formatNumber(
                        summary.unreadCount > 9 ? 9 : summary.unreadCount
                      )}
                      {summary.unreadCount > 9 ? "+" : ""}
                    </span>
                  ) : null}
                </button>
                {bellOpen ? (
                  <div className="absolute left-0 top-full z-30 mt-2 w-[min(22rem,90vw)] overflow-hidden rounded-xl border border-border bg-white shadow-xl">
                    <div className="flex items-center justify-between border-b border-border px-3 py-2">
                      <p className="text-sm font-medium">اعلان‌ها</p>
                      <button
                        type="button"
                        className="text-xs text-primary hover:underline"
                        onClick={() =>
                          void api("/admin/notifications/read-all", {
                            method: "PATCH",
                          }).then(() => refreshNotifications())
                        }
                      >
                        خواندن همه
                      </button>
                    </div>
                    <div className="max-h-80 overflow-y-auto">
                      {notifications.length === 0 ? (
                        <p className="px-3 py-8 text-center text-sm text-muted-foreground">
                          اعلانی نیست
                        </p>
                      ) : (
                        notifications.map((item) => (
                          <Link
                            key={item.id}
                            href={item.href}
                            onClick={() => {
                              if (!item.read) {
                                void api(
                                  `/admin/notifications/${item.id}/read`,
                                  { method: "PATCH" }
                                ).then(() => refreshNotifications());
                              }
                              setBellOpen(false);
                            }}
                            className={cn(
                              "block border-b border-border px-3 py-2.5 hover:bg-muted/60",
                              !item.read && "bg-primary/5"
                            )}
                          >
                            <p className="text-sm font-medium">{item.title}</p>
                            <p className="mt-0.5 text-xs text-muted-foreground">
                              {item.message}
                            </p>
                            <p className="mt-1 text-[10px] text-muted-foreground">
                              {new Date(item.createdAt).toLocaleString("fa-IR")}
                            </p>
                          </Link>
                        ))
                      )}
                    </div>
                  </div>
                ) : null}
              </div>
              <Link
                href="/"
                className="text-xs text-muted-foreground hover:text-foreground"
              >
                مشاهده فروشگاه
              </Link>
            </div>
          </header>

          <div className="p-4 md:p-6 lg:p-8">{children}</div>
        </div>
      </div>

      {mobileOpen && (
        <div className="fixed inset-0 z-40 md:hidden">
          <button
            type="button"
            className="absolute inset-0 bg-black/40"
            onClick={() => setMobileOpen(false)}
            aria-label="بستن"
          />
          <div className="absolute inset-y-0 right-0 flex w-[min(16rem,90vw)] flex-col bg-white shadow-xl">
            <div className="flex items-center justify-between border-b border-border px-4 py-3">
              <span className="text-sm font-semibold">منو</span>
              <button
                type="button"
                onClick={() => setMobileOpen(false)}
                className="rounded-lg p-2 hover:bg-muted"
              >
                <X className="size-5" />
              </button>
            </div>
            <NavLinks onNavigate={() => setMobileOpen(false)} />
          </div>
        </div>
      )}
    </div>
  );
}
