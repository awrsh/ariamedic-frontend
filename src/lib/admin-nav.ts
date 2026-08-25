import type { LucideIcon } from "lucide-react";
import {
  Award,
  Calculator,
  LayoutDashboard,
  Mail,
  MessageSquareText,
  Package,
  Settings,
  ShoppingBag,
  Tags,
  Users,
} from "lucide-react";

export type AdminNavKey =
  | "/admin"
  | "/admin/products"
  | "/admin/categories"
  | "/admin/brands"
  | "/admin/orders"
  | "/admin/accounting"
  | "/admin/tickets"
  | "/admin/contact"
  | "/admin/users"
  | "/admin/settings";

export type AdminNavItem = {
  href: AdminNavKey;
  label: string;
  icon: LucideIcon;
  exact?: boolean;
};

export const ADMIN_NAV: AdminNavItem[] = [
  { href: "/admin", label: "داشبورد", icon: LayoutDashboard, exact: true },
  { href: "/admin/products", label: "محصولات", icon: Package },
  { href: "/admin/categories", label: "دسته‌ها", icon: Tags },
  { href: "/admin/brands", label: "برندها", icon: Award },
  { href: "/admin/orders", label: "سفارش‌ها", icon: ShoppingBag },
  { href: "/admin/accounting", label: "حسابداری", icon: Calculator },
  { href: "/admin/tickets", label: "تیکت‌ها", icon: MessageSquareText },
  { href: "/admin/contact", label: "پیام‌های تماس", icon: Mail },
  { href: "/admin/users", label: "کاربران", icon: Users },
  { href: "/admin/settings", label: "تنظیمات صفحات", icon: Settings },
];

export const ALL_ADMIN_PERMISSIONS: AdminNavKey[] = ADMIN_NAV.map(
  (item) => item.href
);

export const ROLE_DEFAULT_PERMISSIONS: Record<
  "USER" | "ADMIN" | "SUPPORT" | "ACCOUNTANT",
  AdminNavKey[]
> = {
  USER: [],
  ADMIN: [...ALL_ADMIN_PERMISSIONS],
  SUPPORT: [
    "/admin",
    "/admin/orders",
    "/admin/tickets",
    "/admin/contact",
    "/admin/users",
  ],
  ACCOUNTANT: ["/admin", "/admin/orders", "/admin/accounting"],
};

export function resolveAdminPermissions(
  role: string,
  permissions?: string[] | null
): AdminNavKey[] {
  if (role === "ADMIN") return [...ALL_ADMIN_PERMISSIONS];
  if (permissions && permissions.length > 0) {
    return permissions.filter((p): p is AdminNavKey =>
      ALL_ADMIN_PERMISSIONS.includes(p as AdminNavKey)
    );
  }
  if (role === "SUPPORT" || role === "ACCOUNTANT") {
    return ROLE_DEFAULT_PERMISSIONS[role];
  }
  return [];
}

export function canAccessAdminPath(
  pathname: string,
  permissions: AdminNavKey[]
): boolean {
  if (permissions.includes("/admin") && (pathname === "/admin" || pathname === "/admin/")) {
    return true;
  }
  return permissions.some((href) => {
    if (href === "/admin") return pathname === "/admin" || pathname === "/admin/";
    return pathname === href || pathname.startsWith(`${href}/`);
  });
}
