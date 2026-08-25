"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Database, RefreshCw } from "lucide-react";
import { api } from "@/lib/api";
import { apiErrorMessage } from "@/context/UserContext";
import { formatNumber, formatPrice } from "@/lib/format";
import {
  AdminBadge,
  AdminButton,
  AdminPageHeader,
  AdminPanel,
  AdminStatCard,
} from "@/components/admin/AdminUi";

type Summary = {
  products: number;
  categories: number;
  brands: number;
  users: number;
  orders: number;
  pendingOrders: number;
  lowStock: number;
  outOfStock: number;
  specialOffers: number;
  recentOrders: Array<{
    id: string;
    orderNumber: string;
    total: number;
    status: string;
    user?: { phone: string; name: string };
  }>;
  lowStockItems: Array<{
    id: string;
    name: string;
    stock: number;
    slug: string;
  }>;
};

export default function AdminDashboardPage() {
  const [summary, setSummary] = useState<Summary | null>(null);
  const [error, setError] = useState("");
  const [seeding, setSeeding] = useState(false);

  const load = () => {
    void api<Summary>("/admin/dashboard")
      .then(setSummary)
      .catch((err) => setError(apiErrorMessage(err)));
  };

  useEffect(() => {
    load();
  }, []);

  const seedCatalog = async () => {
    setSeeding(true);
    setError("");
    try {
      await api("/admin/dashboard/seed-catalog", { method: "POST" });
      load();
    } catch (err) {
      setError(apiErrorMessage(err));
    } finally {
      setSeeding(false);
    }
  };

  return (
    <div>
      <AdminPageHeader
        title="داشبورد مدیریت"
        description="نمای کلی فروشگاه، موجودی و سفارش‌ها"
        actions={
          <>
            <AdminButton variant="outline" onClick={load}>
              <RefreshCw className="size-4" />
              بروزرسانی
            </AdminButton>
            <AdminButton onClick={() => void seedCatalog()} disabled={seeding}>
              <Database className="size-4" />
              {seeding ? "در حال ورود..." : "ورود کاتالوگ سایت"}
            </AdminButton>
          </>
        }
      />

      {error && (
        <p className="mb-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </p>
      )}

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
        <AdminStatCard label="محصولات" value={summary ? formatNumber(summary.products) : "—"} href="/admin/products" />
        <AdminStatCard label="دسته‌ها" value={summary ? formatNumber(summary.categories) : "—"} href="/admin/categories" />
        <AdminStatCard label="برندها" value={summary ? formatNumber(summary.brands) : "—"} href="/admin/brands" />
        <AdminStatCard label="کاربران" value={summary ? formatNumber(summary.users) : "—"} href="/admin/users" />
        <AdminStatCard label="سفارش‌ها" value={summary ? formatNumber(summary.orders) : "—"} href="/admin/orders" />
        <AdminStatCard
          label="در انتظار بررسی"
          value={summary ? formatNumber(summary.pendingOrders) : "—"}
          href="/admin/orders"
          tone="warning"
        />
        <AdminStatCard
          label="موجودی کم"
          value={summary ? formatNumber(summary.lowStock) : "—"}
          href="/admin/products?lowStock=1"
          tone="warning"
          hint="کمتر یا مساوی ۱۰ عدد"
        />
        <AdminStatCard
          label="ناموجود"
          value={summary ? formatNumber(summary.outOfStock) : "—"}
          href="/admin/products"
          tone="danger"
        />
        <AdminStatCard
          label="پیشنهاد ویژه"
          value={summary ? formatNumber(summary.specialOffers) : "—"}
          href="/admin/products?specialOffer=1"
          tone="success"
        />
      </div>

      <div className="mt-6 grid gap-4 lg:grid-cols-2">
        <AdminPanel>
          <div className="mb-4 flex items-center justify-between">
            <h2 className="font-semibold">موجودی بحرانی</h2>
            <Link href="/admin/products?lowStock=1" className="text-xs text-primary hover:underline">
              مشاهده همه
            </Link>
          </div>
          <div className="space-y-2">
            {(summary?.lowStockItems ?? []).length === 0 && (
              <p className="text-sm text-muted-foreground">موردی نیست.</p>
            )}
            {(summary?.lowStockItems ?? []).map((item) => (
              <div
                key={item.id}
                className="flex items-center justify-between rounded-xl border border-border bg-muted/30 px-3 py-2.5"
              >
                <p className="line-clamp-1 text-sm text-foreground">{item.name}</p>
                <AdminBadge tone={item.stock === 0 ? "danger" : "warning"}>
                  {formatNumber(item.stock)} عدد
                </AdminBadge>
              </div>
            ))}
          </div>
        </AdminPanel>

        <AdminPanel>
          <div className="mb-4 flex items-center justify-between">
            <h2 className="font-semibold">آخرین سفارش‌ها</h2>
            <Link href="/admin/orders" className="text-xs text-primary hover:underline">
              مدیریت سفارش‌ها
            </Link>
          </div>
          <div className="space-y-2">
            {(summary?.recentOrders ?? []).length === 0 && (
              <p className="text-sm text-muted-foreground">سفارشی ثبت نشده است.</p>
            )}
            {(summary?.recentOrders ?? []).map((order) => (
              <div
                key={order.id}
                className="flex items-center justify-between rounded-xl border border-border bg-muted/30 px-3 py-2.5"
              >
                <div>
                  <p className="text-sm" dir="ltr">
                    {order.orderNumber}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {order.user?.name || order.user?.phone || "—"}
                  </p>
                </div>
                <div className="text-left">
                  <p className="text-sm text-primary">{formatPrice(order.total)}</p>
                  <p className="text-xs text-muted-foreground">{order.status}</p>
                </div>
              </div>
            ))}
          </div>
        </AdminPanel>
      </div>
    </div>
  );
}
