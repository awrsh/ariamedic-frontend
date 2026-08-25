"use client";

import { useCallback, useEffect, useState } from "react";
import { api } from "@/lib/api";
import { apiErrorMessage } from "@/context/UserContext";
import { formatNumber } from "@/lib/format";
import {
  AdminButton,
  AdminInput,
  AdminPageHeader,
  AdminPanel,
} from "@/components/admin/AdminUi";

type Category = {
  id: string;
  name: string;
  slug: string;
  icon: string;
  description: string;
  productCount: number;
};

const empty = { name: "", slug: "", icon: "Package", description: "" };

export default function AdminCategoriesPage() {
  const [items, setItems] = useState<Category[]>([]);
  const [form, setForm] = useState(empty);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [error, setError] = useState("");

  const load = useCallback(() => {
    void api<Category[]>("/admin/categories")
      .then(setItems)
      .catch((err) => setError(apiErrorMessage(err)));
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    try {
      if (editingId) {
        await api(`/admin/categories/${editingId}`, { method: "PATCH", body: form });
      } else {
        await api("/admin/categories", { method: "POST", body: form });
      }
      setForm(empty);
      setEditingId(null);
      load();
    } catch (err) {
      setError(apiErrorMessage(err));
    }
  };

  return (
    <div>
      <AdminPageHeader
        title="دسته‌بندی‌ها"
        description={`${formatNumber(items.length)} دسته فعال`}
      />
      {error && (
        <p className="mb-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </p>
      )}
      <AdminPanel className="mb-4">
        <form onSubmit={submit} className="grid gap-3 md:grid-cols-2">
          <AdminInput
            label="نام"
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            required
          />
          <AdminInput
            label="اسلاگ"
            dir="ltr"
            className="text-left"
            value={form.slug}
            onChange={(e) => setForm({ ...form, slug: e.target.value })}
            required
          />
          <AdminInput
            label="آیکون"
            value={form.icon}
            onChange={(e) => setForm({ ...form, icon: e.target.value })}
          />
          <AdminInput
            label="توضیح"
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
          />
          <div className="flex gap-2 md:col-span-2">
            <AdminButton type="submit">{editingId ? "ذخیره" : "افزودن دسته"}</AdminButton>
            {editingId && (
              <AdminButton
                type="button"
                variant="outline"
                onClick={() => {
                  setEditingId(null);
                  setForm(empty);
                }}
              >
                انصراف
              </AdminButton>
            )}
          </div>
        </form>
      </AdminPanel>
      <AdminPanel className="overflow-hidden p-0">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="border-b border-border bg-muted/50 text-right text-muted-foreground">
              <tr>
                <th className="p-4 text-right font-medium">نام</th>
                <th className="p-4 text-right font-medium">اسلاگ</th>
                <th className="p-4 text-right font-medium">محصولات</th>
                <th className="p-4 text-right font-medium" />
              </tr>
            </thead>
            <tbody>
              {items.map((item) => (
                <tr key={item.id} className="border-b border-border">
                  <td className="p-4">{item.name}</td>
                  <td className="p-4 text-muted-foreground" dir="ltr">
                    {item.slug}
                  </td>
                  <td className="p-4 text-primary">{formatNumber(item.productCount)}</td>
                  <td className="p-4">
                    <div className="flex justify-end gap-2">
                      <AdminButton
                        variant="outline"
                        onClick={() => {
                          setEditingId(item.id);
                          setForm({
                            name: item.name,
                            slug: item.slug,
                            icon: item.icon,
                            description: item.description,
                          });
                        }}
                      >
                        ویرایش
                      </AdminButton>
                      <AdminButton
                        variant="danger"
                        onClick={() => {
                          if (!confirm("حذف این دسته؟")) return;
                          void api(`/admin/categories/${item.id}`, { method: "DELETE" })
                            .then(load)
                            .catch((err) => setError(apiErrorMessage(err)));
                        }}
                      >
                        حذف
                      </AdminButton>
                    </div>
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
