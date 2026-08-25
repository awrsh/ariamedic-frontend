"use client";

import { useCallback, useEffect, useState } from "react";
import { api } from "@/lib/api";
import { apiErrorMessage } from "@/context/UserContext";
import { formatNumber, formatPrice } from "@/lib/format";
import {
  AdminBadge,
  AdminButton,
  AdminInput,
  AdminPageHeader,
  AdminPanel,
  AdminSelect,
  AdminStatCard,
} from "@/components/admin/AdminUi";

type Summary = {
  ordersCount: number;
  orderRevenue: number;
  deliveredRevenue: number;
  pendingRevenue: number;
  cancelledTotal: number;
  byStatus: Record<string, { count: number; total: number }>;
  manualIncome: number;
  manualExpense: number;
  net: number;
  ledgerCount: number;
};

type OrderRow = {
  id: string;
  orderNumber: string;
  status: string;
  total: number;
  userPhone: string | null;
  userName: string | null;
  itemsCount: number;
  createdAt: string;
};

type LedgerRow = {
  id: string;
  type: "INCOME" | "EXPENSE";
  title: string;
  description: string;
  amount: number;
  category: string | null;
  createdAt: string;
};

const statusLabel: Record<string, string> = {
  pending: "در انتظار",
  processing: "در حال پردازش",
  shipped: "ارسال‌شده",
  delivered: "تحویل‌شده",
  cancelled: "لغو‌شده",
};

export default function AdminAccountingPage() {
  const [summary, setSummary] = useState<Summary | null>(null);
  const [orders, setOrders] = useState<OrderRow[]>([]);
  const [ledger, setLedger] = useState<LedgerRow[]>([]);
  const [error, setError] = useState("");
  const [form, setForm] = useState({
    type: "INCOME" as "INCOME" | "EXPENSE",
    title: "",
    description: "",
    amount: "",
    category: "",
  });

  const load = useCallback(() => {
    void Promise.all([
      api<Summary>("/admin/accounting/summary"),
      api<OrderRow[]>("/admin/accounting/orders"),
      api<LedgerRow[]>("/admin/accounting/ledger"),
    ])
      .then(([s, o, l]) => {
        setSummary(s);
        setOrders(o);
        setLedger(l);
      })
      .catch((err) => setError(apiErrorMessage(err)));
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const submitLedger = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    try {
      await api("/admin/accounting/ledger", {
        method: "POST",
        body: {
          type: form.type,
          title: form.title,
          description: form.description,
          amount: Number(form.amount),
          category: form.category || undefined,
        },
      });
      setForm({
        type: "INCOME",
        title: "",
        description: "",
        amount: "",
        category: "",
      });
      load();
    } catch (err) {
      setError(apiErrorMessage(err));
    }
  };

  return (
    <div>
      <AdminPageHeader
        title="حسابداری"
        description="خلاصه مالی سفارش‌ها، درآمد تحقق‌یافته و دفتر دستی"
      />
      {error && (
        <p className="mb-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </p>
      )}

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <AdminStatCard
          label="درآمد تحویل‌شده"
          value={summary ? formatPrice(summary.deliveredRevenue) : "—"}
          tone="success"
        />
        <AdminStatCard
          label="در انتظار وصول"
          value={summary ? formatPrice(summary.pendingRevenue) : "—"}
          tone="warning"
        />
        <AdminStatCard
          label="هزینه‌های ثبت‌شده"
          value={summary ? formatPrice(summary.manualExpense) : "—"}
          tone="danger"
        />
        <AdminStatCard
          label="سود خالص تقریبی"
          value={summary ? formatPrice(summary.net) : "—"}
        />
      </div>

      <div className="mt-4 grid gap-3 sm:grid-cols-3">
        <AdminPanel>
          <p className="text-sm text-muted-foreground">تعداد سفارش‌ها</p>
          <p className="mt-1 text-xl font-semibold">
            {summary ? formatNumber(summary.ordersCount) : "—"}
          </p>
        </AdminPanel>
        <AdminPanel>
          <p className="text-sm text-muted-foreground">درآمد کل (بدون لغو)</p>
          <p className="mt-1 text-xl font-semibold">
            {summary ? formatPrice(summary.orderRevenue) : "—"}
          </p>
        </AdminPanel>
        <AdminPanel>
          <p className="text-sm text-muted-foreground">درآمد دستی</p>
          <p className="mt-1 text-xl font-semibold">
            {summary ? formatPrice(summary.manualIncome) : "—"}
          </p>
        </AdminPanel>
      </div>

      {summary && (
        <AdminPanel className="mt-4">
          <h2 className="mb-3 font-semibold">تفکیک وضعیت سفارش</h2>
          <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-5">
            {Object.entries(summary.byStatus).map(([status, data]) => (
              <div
                key={status}
                className="rounded-lg border border-border bg-muted/30 px-3 py-2"
              >
                <p className="text-xs text-muted-foreground">
                  {statusLabel[status] ?? status}
                </p>
                <p className="text-sm font-medium">
                  {formatNumber(data.count)} سفارش
                </p>
                <p className="text-xs text-primary">{formatPrice(data.total)}</p>
              </div>
            ))}
          </div>
        </AdminPanel>
      )}

      <div className="mt-4 grid gap-4 xl:grid-cols-2">
        <AdminPanel>
          <h2 className="mb-4 font-semibold">ثبت سند دستی</h2>
          <form onSubmit={submitLedger} className="space-y-3">
            <AdminSelect
              label="نوع سند"
              value={form.type}
              onValueChange={(type) =>
                setForm({ ...form, type: type as "INCOME" | "EXPENSE" })
              }
              options={[
                { value: "INCOME", label: "درآمد" },
                { value: "EXPENSE", label: "هزینه" },
              ]}
            />
            <AdminInput
              label="عنوان"
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              required
            />
            <AdminInput
              label="مبلغ (تومان)"
              numeric
              value={form.amount}
              onChange={(e) => setForm({ ...form, amount: e.target.value })}
              required
            />
            <AdminInput
              label="دسته‌بندی"
              value={form.category}
              onChange={(e) => setForm({ ...form, category: e.target.value })}
            />
            <AdminInput
              label="توضیح"
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
            />
            <AdminButton type="submit" className="w-full">
              ثبت در دفتر
            </AdminButton>
          </form>
        </AdminPanel>

        <AdminPanel className="overflow-hidden p-0">
          <div className="border-b border-border px-4 py-3 font-semibold">
            دفتر دستی
          </div>
          <div className="max-h-80 overflow-y-auto">
            {ledger.length === 0 ? (
              <p className="p-4 text-sm text-muted-foreground">سندی ثبت نشده.</p>
            ) : (
              <ul className="divide-y divide-border">
                {ledger.map((row) => (
                  <li key={row.id} className="flex items-center justify-between gap-3 px-4 py-3">
                    <div>
                      <p className="text-sm font-medium">{row.title}</p>
                      <p className="text-xs text-muted-foreground">
                        {new Date(row.createdAt).toLocaleDateString("fa-IR")}
                        {row.category ? ` · ${row.category}` : ""}
                      </p>
                    </div>
                    <div className="text-left">
                      <AdminBadge tone={row.type === "INCOME" ? "success" : "danger"}>
                        {row.type === "INCOME" ? "درآمد" : "هزینه"}
                      </AdminBadge>
                      <p className="mt-1 text-sm font-medium">
                        {formatPrice(row.amount)}
                      </p>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </AdminPanel>
      </div>

      <AdminPanel className="mt-4 overflow-hidden p-0">
        <div className="border-b border-border px-4 py-3 font-semibold">
          تراکنش‌های سفارش
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[720px] text-sm">
            <thead className="border-b border-border bg-muted/50 text-right text-muted-foreground">
              <tr>
                <th className="p-3 text-right font-medium">شماره</th>
                <th className="p-3 text-right font-medium">مشتری</th>
                <th className="p-3 text-right font-medium">وضعیت</th>
                <th className="p-3 text-right font-medium">اقلام</th>
                <th className="p-3 text-right font-medium">مبلغ</th>
                <th className="p-3 text-right font-medium">تاریخ</th>
              </tr>
            </thead>
            <tbody>
              {orders.map((order) => (
                <tr key={order.id} className="border-b border-border">
                  <td className="p-3" dir="ltr">
                    {order.orderNumber}
                  </td>
                  <td className="p-3">
                    <p>{order.userName || "—"}</p>
                    <p className="text-xs text-muted-foreground" dir="ltr">
                      {order.userPhone}
                    </p>
                  </td>
                  <td className="p-3">
                    {statusLabel[order.status] ?? order.status}
                  </td>
                  <td className="p-3">{formatNumber(order.itemsCount)}</td>
                  <td className="p-3 text-primary">{formatPrice(order.total)}</td>
                  <td className="p-3 text-xs text-muted-foreground">
                    {new Date(order.createdAt).toLocaleDateString("fa-IR")}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </AdminPanel>
    </div>
  );
}
