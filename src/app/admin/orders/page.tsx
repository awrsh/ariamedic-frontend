"use client";

import { useCallback, useEffect, useState } from "react";
import { api } from "@/lib/api";
import { apiErrorMessage } from "@/context/UserContext";
import { formatNumber, formatPrice } from "@/lib/format";
import {
  AdminBadge,
  AdminPageHeader,
  AdminPanel,
  AdminSelect,
} from "@/components/admin/AdminUi";

const STATUSES = ["pending", "processing", "shipped", "delivered", "cancelled"] as const;

const statusLabel: Record<(typeof STATUSES)[number], string> = {
  pending: "در انتظار",
  processing: "پردازش",
  shipped: "ارسال‌شده",
  delivered: "تحویل",
  cancelled: "لغو",
};

const statusTone: Record<(typeof STATUSES)[number], "default" | "warning" | "success" | "danger"> = {
  pending: "warning",
  processing: "default",
  shipped: "default",
  delivered: "success",
  cancelled: "danger",
};

type OrderRow = {
  id: string;
  orderNumber: string;
  date: string;
  status: (typeof STATUSES)[number];
  total: number;
  trackingCode?: string;
  user?: { phone: string; name: string };
  items: { productName: string; quantity: number }[];
};

export default function AdminOrdersPage() {
  const [items, setItems] = useState<OrderRow[]>([]);
  const [error, setError] = useState("");
  const [statusFilter, setStatusFilter] = useState("");

  const load = useCallback(() => {
    void api<OrderRow[]>("/admin/orders")
      .then(setItems)
      .catch((err) => setError(apiErrorMessage(err)));
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const filtered = statusFilter
    ? items.filter((item) => item.status === statusFilter)
    : items;

  const updateStatus = async (
    id: string,
    status: (typeof STATUSES)[number]
  ) => {
    setError("");
    try {
      await api(`/admin/orders/${id}`, { method: "PATCH", body: { status } });
      load();
    } catch (err) {
      setError(apiErrorMessage(err));
    }
  };

  return (
    <div>
      <AdminPageHeader
        title="سفارش‌ها"
        description={`${formatNumber(items.length)} سفارش`}
        actions={
          <AdminSelect
            className="w-48"
            label="فیلتر وضعیت"
            value={statusFilter}
            onValueChange={setStatusFilter}
            options={[
              { value: "", label: "همه وضعیت‌ها" },
              ...STATUSES.map((status) => ({
                value: status,
                label: statusLabel[status],
              })),
            ]}
          />
        }
      />
      {error && (
        <p className="mb-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </p>
      )}
      <div className="space-y-3">
        {filtered.length === 0 && (
          <AdminPanel>
            <p className="text-sm text-muted-foreground">سفارشی برای نمایش نیست.</p>
          </AdminPanel>
        )}
        {filtered.map((order) => (
          <AdminPanel key={order.id}>
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <p className="font-semibold" dir="ltr">
                    {order.orderNumber}
                  </p>
                  <AdminBadge tone={statusTone[order.status]}>
                    {statusLabel[order.status]}
                  </AdminBadge>
                </div>
                <p className="mt-1 text-sm text-muted-foreground">
                  {order.user?.name || order.user?.phone || "کاربر ناشناس"} ·{" "}
                  {formatPrice(order.total)}
                </p>
              </div>
              <AdminSelect
                className="w-44"
                label="وضعیت"
                value={order.status}
                onValueChange={(value) =>
                  void updateStatus(order.id, value as (typeof STATUSES)[number])
                }
                options={STATUSES.map((status) => ({
                  value: status,
                  label: statusLabel[status],
                }))}
              />
            </div>
            <ul className="mt-4 space-y-1 border-t border-border pt-3 text-sm text-muted-foreground">
              {order.items.map((item, index) => (
                <li key={`${order.id}-${index}`}>
                  {item.productName} × {formatNumber(item.quantity)}
                </li>
              ))}
            </ul>
          </AdminPanel>
        ))}
      </div>
    </div>
  );
}
