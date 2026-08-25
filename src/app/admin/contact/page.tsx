"use client";

import { useCallback, useEffect, useState } from "react";
import { api } from "@/lib/api";
import { apiErrorMessage } from "@/context/UserContext";
import { formatNumber } from "@/lib/format";
import {
  AdminBadge,
  AdminButton,
  AdminPageHeader,
  AdminPanel,
} from "@/components/admin/AdminUi";

type ContactRow = {
  id: string;
  name: string;
  phone: string;
  email: string | null;
  message: string;
  read: boolean;
  createdAt: string;
};

export default function AdminContactPage() {
  const [items, setItems] = useState<ContactRow[]>([]);
  const [error, setError] = useState("");
  const [selected, setSelected] = useState<ContactRow | null>(null);

  const load = useCallback(() => {
    void api<ContactRow[]>("/admin/contact")
      .then(setItems)
      .catch((err) => setError(apiErrorMessage(err)));
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const markRead = async (item: ContactRow) => {
    setSelected(item);
    if (item.read) return;
    try {
      await api(`/admin/contact/${item.id}/read`, { method: "PATCH" });
      setItems((prev) =>
        prev.map((row) => (row.id === item.id ? { ...row, read: true } : row))
      );
      setSelected({ ...item, read: true });
    } catch (err) {
      setError(apiErrorMessage(err));
    }
  };

  const unread = items.filter((item) => !item.read).length;

  return (
    <div>
      <AdminPageHeader
        title="پیام‌های تماس با ما"
        description={`${formatNumber(items.length)} پیام — ${formatNumber(unread)} خوانده‌نشده`}
      />
      {error ? (
        <p className="mb-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </p>
      ) : null}

      <div className="grid gap-4 lg:grid-cols-[1.1fr_0.9fr]">
        <AdminPanel className="overflow-hidden p-0">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[640px] text-sm">
              <thead className="bg-muted/40 text-muted-foreground">
                <tr>
                  <th className="p-3 text-right font-medium">نام</th>
                  <th className="p-3 text-right font-medium">تلفن</th>
                  <th className="p-3 text-right font-medium">وضعیت</th>
                  <th className="p-3 text-right font-medium">تاریخ</th>
                  <th className="p-3 text-right font-medium" />
                </tr>
              </thead>
              <tbody>
                {items.map((item) => (
                  <tr key={item.id} className="border-t border-border">
                    <td className="p-3 font-medium">{item.name}</td>
                    <td className="p-3" dir="ltr">
                      {item.phone}
                    </td>
                    <td className="p-3">
                      <AdminBadge tone={item.read ? "default" : "warning"}>
                        {item.read ? "خوانده‌شده" : "جدید"}
                      </AdminBadge>
                    </td>
                    <td className="p-3 text-xs text-muted-foreground">
                      {new Date(item.createdAt).toLocaleString("fa-IR")}
                    </td>
                    <td className="p-3">
                      <AdminButton
                        type="button"
                        variant="outline"
                        onClick={() => void markRead(item)}
                      >
                        مشاهده
                      </AdminButton>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </AdminPanel>

        <AdminPanel>
          {selected ? (
            <div className="space-y-3">
              <h2 className="font-semibold">{selected.name}</h2>
              <p className="text-sm" dir="ltr">
                {selected.phone}
              </p>
              {selected.email ? (
                <p className="text-sm" dir="ltr">
                  {selected.email}
                </p>
              ) : null}
              <p className="whitespace-pre-wrap rounded-xl bg-muted/40 p-3 text-sm leading-7">
                {selected.message}
              </p>
            </div>
          ) : (
            <p className="text-sm text-muted-foreground">
              یک پیام را برای مشاهده انتخاب کنید.
            </p>
          )}
        </AdminPanel>
      </div>
    </div>
  );
}
