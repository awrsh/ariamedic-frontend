"use client";

import { useState } from "react";
import { AccountLayout } from "@/components/account/AccountLayout";
import { OrderDetailDialog } from "@/components/account/AccountDialogs";
import { useUser } from "@/context/UserContext";
import { formatPrice, formatDate } from "@/lib/format";
import { Badge } from "@/components/ui/Badge";
import { EmptyState } from "@/components/ui/EmptyState";
import { Package, ChevronLeft } from "lucide-react";
import type { Order } from "@/types";

const statusLabels: Record<string, { label: string; variant: "default" | "secondary" | "success" | "destructive" }> = {
  pending: { label: "در انتظار", variant: "secondary" },
  processing: { label: "در حال پردازش", variant: "default" },
  shipped: { label: "ارسال شده", variant: "default" },
  delivered: { label: "تحویل شده", variant: "success" },
  cancelled: { label: "لغو شده", variant: "destructive" },
};

export default function OrdersPage() {
  const { orders } = useUser();
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);

  return (
    <AccountLayout title="سفارش‌های من">
      <div className="rounded-2xl border border-border/50 bg-card p-4 sm:p-5 md:p-6">
        <h2 className="mb-5 hidden text-lg font-bold lg:block">سفارش‌های من</h2>
        {orders.length > 0 ? (
          <div className="space-y-3">
            {orders.map((order) => {
              const status = statusLabels[order.status];
              return (
                <button
                  key={order.id}
                  type="button"
                  onClick={() => setSelectedOrder(order)}
                  className="w-full rounded-xl border border-border/50 p-3.5 text-right transition-colors hover:bg-muted/30 sm:p-4"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="truncate font-medium">{order.id}</p>
                      <p className="mt-1 text-xs text-muted-foreground">{formatDate(order.date)}</p>
                    </div>
                    <Badge variant={status.variant}>{status.label}</Badge>
                  </div>
                  <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-sm">
                    <span className="font-bold text-primary">{formatPrice(order.total)}</span>
                    <div className="flex items-center gap-1 text-xs text-primary">
                      جزئیات
                      <ChevronLeft className="size-3.5" />
                    </div>
                  </div>
                  {order.trackingCode && (
                    <p className="mt-2 truncate text-xs text-muted-foreground">
                      کد پیگیری: {order.trackingCode}
                    </p>
                  )}
                </button>
              );
            })}
          </div>
        ) : (
          <EmptyState
            icon={<Package className="size-10" />}
            title="سفارشی وجود ندارد"
            description="هنوز سفارشی ثبت نکرده‌اید."
            actionLabel="مشاهده محصولات"
            actionHref="/shop"
          />
        )}
      </div>
      <OrderDetailDialog
        open={!!selectedOrder}
        onOpenChange={(open) => !open && setSelectedOrder(null)}
        order={selectedOrder}
      />
    </AccountLayout>
  );
}
