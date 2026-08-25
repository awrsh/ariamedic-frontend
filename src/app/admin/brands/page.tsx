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

type Brand = { id: string; name: string; slug: string; logo: string };
const empty = { name: "", slug: "", logo: "" };

export default function AdminBrandsPage() {
  const [items, setItems] = useState<Brand[]>([]);
  const [form, setForm] = useState(empty);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [error, setError] = useState("");
  const [q, setQ] = useState("");

  const load = useCallback(() => {
    void api<Brand[]>("/admin/brands")
      .then(setItems)
      .catch((err) => setError(apiErrorMessage(err)));
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const filtered = items.filter(
    (item) =>
      !q.trim() ||
      item.name.includes(q.trim()) ||
      item.slug.includes(q.trim())
  );

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    try {
      if (editingId) {
        await api(`/admin/brands/${editingId}`, { method: "PATCH", body: form });
      } else {
        await api("/admin/brands", { method: "POST", body: form });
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
        title="برندها"
        description={`${formatNumber(items.length)} برند`}
      />
      {error && (
        <p className="mb-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </p>
      )}
      <AdminPanel className="mb-4">
        <form onSubmit={submit} className="grid gap-3 md:grid-cols-3">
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
            label="لوگو / حرف"
            value={form.logo}
            onChange={(e) => setForm({ ...form, logo: e.target.value })}
          />
          <div className="flex gap-2 md:col-span-3">
            <AdminButton type="submit">{editingId ? "ذخیره" : "افزودن برند"}</AdminButton>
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
      <AdminPanel className="mb-4">
        <AdminInput
          label="جستجوی برند"
          value={q}
          onChange={(e) => setQ(e.target.value)}
        />
      </AdminPanel>
      <AdminPanel className="overflow-hidden p-0">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="border-b border-border bg-muted/50 text-right text-muted-foreground">
              <tr>
                <th className="p-4 text-right font-medium">نام</th>
                <th className="p-4 text-right font-medium">اسلاگ</th>
                <th className="p-4 text-right font-medium" />
              </tr>
            </thead>
            <tbody>
              {filtered.map((item) => (
                <tr key={item.id} className="border-b border-border">
                  <td className="p-4">
                    <span className="ml-2 inline-flex size-7 items-center justify-center rounded-lg bg-primary/10 text-primary">
                      {item.logo || item.name.slice(0, 1)}
                    </span>
                    {item.name}
                  </td>
                  <td className="p-4 text-muted-foreground" dir="ltr">
                    {item.slug}
                  </td>
                  <td className="p-4">
                    <div className="flex justify-end gap-2">
                      <AdminButton
                        variant="outline"
                        onClick={() => {
                          setEditingId(item.id);
                          setForm({
                            name: item.name,
                            slug: item.slug,
                            logo: item.logo,
                          });
                        }}
                      >
                        ویرایش
                      </AdminButton>
                      <AdminButton
                        variant="danger"
                        onClick={() => {
                          if (!confirm("حذف این برند؟")) return;
                          void api(`/admin/brands/${item.id}`, { method: "DELETE" })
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
