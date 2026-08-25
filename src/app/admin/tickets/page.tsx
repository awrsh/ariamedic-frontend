"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { api } from "@/lib/api";
import { apiErrorMessage } from "@/context/UserContext";
import { formatNumber } from "@/lib/format";
import {
  AdminBadge,
  AdminButton,
  AdminInput,
  AdminPageHeader,
  AdminPanel,
  AdminSelect,
  AdminTextarea,
} from "@/components/admin/AdminUi";

type TicketListItem = {
  id: string;
  subject: string;
  status: "OPEN" | "IN_PROGRESS" | "CLOSED";
  priority: "LOW" | "MEDIUM" | "HIGH";
  user: { id: string; name: string; phone: string };
  messages: unknown[];
  createdAt: string;
  updatedAt: string;
};

const statusTone = {
  OPEN: "warning",
  IN_PROGRESS: "default",
  CLOSED: "success",
} as const;

const statusLabel = {
  OPEN: "باز",
  IN_PROGRESS: "در حال بررسی",
  CLOSED: "بسته",
} as const;

const priorityLabel = {
  LOW: "کم",
  MEDIUM: "متوسط",
  HIGH: "بالا",
} as const;

export default function AdminTicketsPage() {
  const [items, setItems] = useState<TicketListItem[]>([]);
  const [error, setError] = useState("");
  const [form, setForm] = useState({
    subject: "",
    message: "",
    priority: "MEDIUM",
  });

  const load = useCallback(() => {
    void api<TicketListItem[]>("/admin/tickets")
      .then(setItems)
      .catch((err) => setError(apiErrorMessage(err)));
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const create = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    try {
      await api("/admin/tickets", {
        method: "POST",
        body: form,
      });
      setForm({ subject: "", message: "", priority: "MEDIUM" });
      load();
    } catch (err) {
      setError(apiErrorMessage(err));
    }
  };

  return (
    <div>
      <AdminPageHeader
        title="تیکت‌ها"
        description={`${formatNumber(items.length)} تیکت پشتیبانی`}
      />
      {error && (
        <p className="mb-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </p>
      )}

      <div className="grid gap-4 xl:grid-cols-[360px_1fr]">
        <AdminPanel>
          <h2 className="mb-4 font-semibold">تیکت جدید</h2>
          <form onSubmit={create} className="space-y-3">
            <AdminInput
              label="موضوع"
              value={form.subject}
              onChange={(e) => setForm({ ...form, subject: e.target.value })}
              required
            />
            <AdminSelect
              label="اولویت"
              value={form.priority}
              onValueChange={(priority) => setForm({ ...form, priority })}
              options={[
                { value: "LOW", label: "اولویت کم" },
                { value: "MEDIUM", label: "اولویت متوسط" },
                { value: "HIGH", label: "اولویت بالا" },
              ]}
            />
            <AdminTextarea
              label="پیام اولیه"
              value={form.message}
              onChange={(e) => setForm({ ...form, message: e.target.value })}
              required
            />
            <AdminButton type="submit" className="w-full">
              ایجاد تیکت
            </AdminButton>
          </form>
        </AdminPanel>

        <AdminPanel className="overflow-hidden p-0">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[720px] text-sm">
              <thead className="border-b border-border bg-muted/50 text-right text-muted-foreground">
                <tr>
                  <th className="p-4 text-right font-medium">موضوع</th>
                  <th className="p-4 text-right font-medium">کاربر</th>
                  <th className="p-4 text-right font-medium">اولویت</th>
                  <th className="p-4 text-right font-medium">وضعیت</th>
                  <th className="p-4 text-right font-medium">پیام‌ها</th>
                  <th className="p-4 text-right font-medium" />
                </tr>
              </thead>
              <tbody>
                {items.length === 0 && (
                  <tr>
                    <td colSpan={6} className="p-8 text-center text-muted-foreground">
                      تیکتی ثبت نشده است.
                    </td>
                  </tr>
                )}
                {items.map((ticket) => (
                  <tr key={ticket.id} className="border-b border-border">
                    <td className="p-4 font-medium">{ticket.subject}</td>
                    <td className="p-4">
                      <p>{ticket.user.name || "—"}</p>
                      <p className="text-xs text-muted-foreground" dir="ltr">
                        {ticket.user.phone}
                      </p>
                    </td>
                    <td className="p-4">{priorityLabel[ticket.priority]}</td>
                    <td className="p-4">
                      <AdminBadge tone={statusTone[ticket.status]}>
                        {statusLabel[ticket.status]}
                      </AdminBadge>
                    </td>
                    <td className="p-4">{formatNumber(ticket.messages?.length ?? 0)}</td>
                    <td className="p-4 text-left">
                      <Link
                        href={`/admin/tickets/${ticket.id}`}
                        className="inline-flex h-9 items-center rounded-lg border border-border px-3 hover:bg-muted"
                      >
                        مشاهده
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </AdminPanel>
      </div>
    </div>
  );
}
