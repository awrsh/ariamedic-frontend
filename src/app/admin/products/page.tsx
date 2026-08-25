"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { Plus, Search } from "lucide-react";
import { api } from "@/lib/api";
import { apiErrorMessage } from "@/context/UserContext";
import { formatNumber, formatPrice } from "@/lib/format";
import { SEARCH_DEBOUNCE_MS, useDebounce } from "@/lib/hooks";
import { resolveImageUrl } from "@/components/admin/ProductImageField";
import {
  AdminBadge,
  AdminButton,
  AdminInput,
  AdminPageHeader,
  AdminPanel,
  AdminSelect,
} from "@/components/admin/AdminUi";

type Option = { id: string; name: string; slug: string };

type ProductRow = {
  id: string;
  name: string;
  slug: string;
  price: number;
  discountPrice?: number;
  stock: number;
  category: string;
  brand: string;
  categorySlug: string;
  brandSlug: string;
  images: string[];
  isBestSeller?: boolean;
  isSpecialOffer?: boolean;
  rating?: number;
  reviewsCount?: number;
};

function StockCell({
  productId,
  stock,
  onSaved,
  onError,
}: {
  productId: string;
  stock: number;
  onSaved: () => void;
  onError: (message: string) => void;
}) {
  const [value, setValue] = useState(String(stock));

  useEffect(() => {
    setValue(String(stock));
  }, [stock]);

  return (
    <div className="w-28">
      <AdminInput
        label="موجودی"
        hideLabel
        numeric
        value={value}
        onChange={(e) => setValue(e.target.value)}
        onBlur={() => {
          const next = Number(value);
          if (Number.isNaN(next) || next === stock) return;
          void api(`/admin/products/${productId}/stock`, {
            method: "PATCH",
            body: { stock: next },
          })
            .then(onSaved)
            .catch((err) => onError(apiErrorMessage(err)));
        }}
      />
    </div>
  );
}

export default function AdminProductsPage() {
  const [items, setItems] = useState<ProductRow[]>([]);
  const [meta, setMeta] = useState({ total: 0, page: 1, totalPages: 1 });
  const [categories, setCategories] = useState<Option[]>([]);
  const [brands, setBrands] = useState<Option[]>([]);
  const [q, setQ] = useState("");
  const debouncedQ = useDebounce(q, SEARCH_DEBOUNCE_MS);
  const [categorySlug, setCategorySlug] = useState("");
  const [brandSlug, setBrandSlug] = useState("");
  const [lowStock, setLowStock] = useState(false);
  const [specialOffer, setSpecialOffer] = useState(false);
  const [page, setPage] = useState(1);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.get("lowStock") === "1") setLowStock(true);
    if (params.get("specialOffer") === "1") setSpecialOffer(true);
  }, []);

  const queryString = useMemo(() => {
    const params = new URLSearchParams();
    params.set("page", String(page));
    params.set("limit", "20");
    params.set("sort", "newest");
    if (debouncedQ.trim()) params.set("q", debouncedQ.trim());
    if (categorySlug) params.set("categories", categorySlug);
    if (brandSlug) params.set("brands", brandSlug);
    if (lowStock) params.set("lowStock", "true");
    if (specialOffer) params.set("specialOffer", "true");
    return params.toString();
  }, [page, debouncedQ, categorySlug, brandSlug, lowStock, specialOffer]);

  const load = useCallback(() => {
    setLoading(true);
    void Promise.all([
      api<{ data: ProductRow[]; meta: { total: number; page: number; totalPages: number } }>(
        `/admin/products?${queryString}`
      ),
      api<Option[]>("/admin/categories"),
      api<Option[]>("/admin/brands"),
    ])
      .then(([products, cats, brandList]) => {
        setItems(products.data);
        setMeta(products.meta);
        setCategories(cats);
        setBrands(brandList);
      })
      .catch((err) => setError(apiErrorMessage(err)))
      .finally(() => setLoading(false));
  }, [queryString]);

  useEffect(() => {
    load();
  }, [load]);

  return (
    <div>
      <AdminPageHeader
        title="محصولات"
        description={`${formatNumber(meta.total)} محصول در کاتالوگ — برای افزودن به صفحه جداگانه بروید`}
        actions={
          <Link
            href="/admin/products/new"
            className="inline-flex h-9 items-center justify-center gap-2 rounded-lg bg-primary px-3.5 text-sm font-medium text-primary-foreground hover:bg-primary/90"
          >
            <Plus className="size-4" />
            محصول جدید
          </Link>
        }
      />

      {error && (
        <p className="mb-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </p>
      )}

      <AdminPanel className="mb-4">
        <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-5">
          <div className="relative xl:col-span-2">
            <Search className="pointer-events-none absolute top-1/2 right-3 size-4 -translate-y-1/2 text-muted-foreground" />
            <AdminInput
              className="pr-10"
              label="جستجوی محصول"
              placeholder="نام یا توضیح..."
              value={q}
              onChange={(e) => {
                setPage(1);
                setQ(e.target.value);
              }}
            />
          </div>
          <AdminSelect
            label="دسته"
            value={categorySlug}
            onValueChange={(value) => {
              setPage(1);
              setCategorySlug(value);
            }}
            options={[
              { value: "", label: "همه دسته‌ها" },
              ...categories.map((c) => ({ value: c.slug, label: c.name })),
            ]}
          />
          <AdminSelect
            label="برند"
            value={brandSlug}
            onValueChange={(value) => {
              setPage(1);
              setBrandSlug(value);
            }}
            options={[
              { value: "", label: "همه برندها" },
              ...brands.map((b) => ({ value: b.slug, label: b.name })),
            ]}
          />
          <div className="flex flex-wrap gap-2">
            <AdminButton
              type="button"
              variant={lowStock ? "primary" : "outline"}
              className="flex-1"
              onClick={() => {
                setPage(1);
                setLowStock((v) => !v);
              }}
            >
              موجودی کم
            </AdminButton>
            <AdminButton
              type="button"
              variant={specialOffer ? "primary" : "outline"}
              className="flex-1"
              onClick={() => {
                setPage(1);
                setSpecialOffer((v) => !v);
              }}
            >
              پیشنهاد ویژه
            </AdminButton>
          </div>
        </div>
      </AdminPanel>

      <AdminPanel className="overflow-hidden p-0">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[1000px] text-sm">
            <thead className="border-b border-border bg-muted/50 text-right text-muted-foreground">
              <tr>
                <th className="p-4 text-right font-medium">محصول</th>
                <th className="p-4 text-right font-medium">اسلاگ</th>
                <th className="p-4 text-right font-medium">قیمت</th>
                <th className="p-4 text-right font-medium">موجودی</th>
                <th className="p-4 text-right font-medium">امتیاز</th>
                <th className="p-4 text-right font-medium">وضعیت</th>
                <th className="p-4 text-right font-medium" />
              </tr>
            </thead>
            <tbody>
              {loading && (
                <tr>
                  <td colSpan={7} className="p-8 text-center text-muted-foreground">
                    در حال بارگذاری...
                  </td>
                </tr>
              )}
              {!loading && items.length === 0 && (
                <tr>
                  <td colSpan={7} className="p-8 text-center text-muted-foreground">
                    محصولی پیدا نشد.
                  </td>
                </tr>
              )}
              {items.map((item) => (
                <tr key={item.id} className="border-b border-border hover:bg-muted/30">
                  <td className="p-4">
                    <div className="flex items-center gap-3">
                      <div className="relative size-12 shrink-0 overflow-hidden rounded-lg border border-border bg-muted">
                        {item.images?.[0] ? (
                          <Image
                            src={resolveImageUrl(item.images[0])}
                            alt=""
                            fill
                            className="object-cover"
                            unoptimized
                          />
                        ) : null}
                      </div>
                      <div className="min-w-0">
                        <p className="max-w-xs font-medium line-clamp-2">{item.name}</p>
                        <p className="mt-0.5 text-xs text-muted-foreground">
                          {item.category} · {item.brand}
                        </p>
                      </div>
                    </div>
                  </td>
                  <td className="p-4 text-xs text-muted-foreground" dir="ltr">
                    {item.slug}
                  </td>
                  <td className="p-4">
                    <p className="text-primary">
                      {formatPrice(item.discountPrice ?? item.price)}
                    </p>
                    {item.discountPrice ? (
                      <p className="text-xs text-muted-foreground line-through">
                        {formatPrice(item.price)}
                      </p>
                    ) : null}
                  </td>
                  <td className="p-4">
                    <StockCell
                      productId={item.id}
                      stock={item.stock}
                      onSaved={load}
                      onError={setError}
                    />
                  </td>
                  <td className="p-4 text-muted-foreground">
                    {item.rating != null
                      ? `${formatNumber(item.rating)} (${formatNumber(item.reviewsCount ?? 0)})`
                      : "—"}
                  </td>
                  <td className="p-4">
                    <div className="flex flex-wrap gap-1.5">
                      <button
                        type="button"
                        onClick={() =>
                          void api(`/admin/products/${item.id}/flag`, {
                            method: "PATCH",
                            body: { flag: "isBestSeller", value: !item.isBestSeller },
                          }).then(load)
                        }
                      >
                        <AdminBadge tone={item.isBestSeller ? "success" : "default"}>
                          پرفروش
                        </AdminBadge>
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          void api(`/admin/products/${item.id}/flag`, {
                            method: "PATCH",
                            body: {
                              flag: "isSpecialOffer",
                              value: !item.isSpecialOffer,
                            },
                          }).then(load)
                        }
                      >
                        <AdminBadge tone={item.isSpecialOffer ? "warning" : "default"}>
                          ویژه
                        </AdminBadge>
                      </button>
                      {item.stock <= 10 && (
                        <AdminBadge tone={item.stock === 0 ? "danger" : "warning"}>
                          {item.stock === 0 ? "ناموجود" : "کم"}
                        </AdminBadge>
                      )}
                    </div>
                  </td>
                  <td className="p-4">
                    <div className="flex justify-end gap-2">
                      <Link
                        href={`/admin/products/${item.id}`}
                        className="inline-flex h-9 items-center rounded-lg border border-border bg-white px-3 text-sm hover:bg-muted"
                      >
                        ویرایش
                      </Link>
                      <AdminButton
                        variant="danger"
                        onClick={() => {
                          if (!confirm("حذف این محصول؟")) return;
                          void api(`/admin/products/${item.id}`, { method: "DELETE" })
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
        <div className="flex items-center justify-between border-t border-border px-4 py-3 text-sm text-muted-foreground">
          <span>
            صفحه {formatNumber(meta.page)} از {formatNumber(meta.totalPages)}
          </span>
          <div className="flex gap-2">
            <AdminButton
              variant="outline"
              disabled={page <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
            >
              قبلی
            </AdminButton>
            <AdminButton
              variant="outline"
              disabled={page >= meta.totalPages}
              onClick={() => setPage((p) => p + 1)}
            >
              بعدی
            </AdminButton>
          </div>
        </div>
      </AdminPanel>
    </div>
  );
}
