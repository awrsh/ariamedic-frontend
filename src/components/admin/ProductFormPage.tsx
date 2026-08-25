"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowRight, Save } from "lucide-react";
import { api } from "@/lib/api";
import { apiErrorMessage } from "@/context/UserContext";
import {
  AdminButton,
  AdminInput,
  AdminPageHeader,
  AdminPanel,
  AdminSelect,
  AdminTextarea,
} from "@/components/admin/AdminUi";
import { ProductImageField } from "@/components/admin/ProductImageField";

type Option = { id: string; name: string; slug: string };

export type ProductFormState = {
  name: string;
  slug: string;
  description: string;
  shortDescription: string;
  price: string;
  discountPrice: string;
  stock: string;
  categoryId: string;
  brandId: string;
  images: string[];
  tags: string;
  usage: string;
  digikalaUrl: string;
  isBestSeller: boolean;
  isSpecialOffer: boolean;
};

export const emptyProductForm: ProductFormState = {
  name: "",
  slug: "",
  description: "",
  shortDescription: "",
  price: "",
  discountPrice: "",
  stock: "0",
  categoryId: "",
  brandId: "",
  images: [],
  tags: "",
  usage: "",
  digikalaUrl: "",
  isBestSeller: false,
  isSpecialOffer: false,
};

export function ProductFormPage({
  mode,
  productId,
}: {
  mode: "create" | "edit";
  productId?: string;
}) {
  const router = useRouter();
  const [form, setForm] = useState<ProductFormState>(emptyProductForm);
  const [categories, setCategories] = useState<Option[]>([]);
  const [brands, setBrands] = useState<Option[]>([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(mode === "edit");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    void Promise.all([
      api<Option[]>("/admin/categories"),
      api<Option[]>("/admin/brands"),
    ])
      .then(([cats, brandList]) => {
        setCategories(cats);
        setBrands(brandList);
      })
      .catch((err) => setError(apiErrorMessage(err)));
  }, []);

  useEffect(() => {
    if (mode !== "edit" || !productId) return;
    setLoading(true);
    void api<{
      name: string;
      slug: string;
      description: string;
      shortDescription: string;
      price: number;
      discountPrice?: number;
      stock: number;
      categoryId?: string;
      brandId?: string;
      images: string[];
      tags?: string[];
      usage?: string;
      digikalaUrl?: string;
      isBestSeller?: boolean;
      isSpecialOffer?: boolean;
    }>(`/admin/products/${productId}`)
      .then((item) => {
        setForm({
          name: item.name,
          slug: item.slug,
          description: item.description,
          shortDescription: item.shortDescription ?? "",
          price: String(item.price),
          discountPrice: item.discountPrice ? String(item.discountPrice) : "",
          stock: String(item.stock),
          categoryId: item.categoryId ?? "",
          brandId: item.brandId ?? "",
          images: item.images ?? [],
          tags: (item.tags ?? []).join(", "),
          usage: item.usage ?? "",
          digikalaUrl: item.digikalaUrl ?? "",
          isBestSeller: !!item.isBestSeller,
          isSpecialOffer: !!item.isSpecialOffer,
        });
      })
      .catch((err) => setError(apiErrorMessage(err)))
      .finally(() => setLoading(false));
  }, [mode, productId]);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError("");
    const body = {
      name: form.name,
      slug: form.slug,
      description: form.description,
      shortDescription: form.shortDescription,
      price: Number(form.price),
      discountPrice: form.discountPrice ? Number(form.discountPrice) : undefined,
      stock: Number(form.stock),
      categoryId: form.categoryId,
      brandId: form.brandId,
      images: form.images,
      tags: form.tags
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean),
      usage: form.usage,
      digikalaUrl: form.digikalaUrl || undefined,
      isBestSeller: form.isBestSeller,
      isSpecialOffer: form.isSpecialOffer,
    };
    try {
      if (mode === "edit" && productId) {
        await api(`/admin/products/${productId}`, { method: "PATCH", body });
      } else {
        await api("/admin/products", { method: "POST", body });
      }
      router.push("/admin/products");
      router.refresh();
    } catch (err) {
      setError(apiErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <p className="text-sm text-muted-foreground">در حال بارگذاری...</p>;
  }

  return (
    <div className="mx-auto max-w-4xl">
      <AdminPageHeader
        title={mode === "create" ? "افزودن محصول" : "ویرایش محصول"}
        description="اطلاعات کامل محصول، تصاویر و موجودی را وارد کنید"
        actions={
          <Link
            href="/admin/products"
            className="inline-flex h-9 items-center justify-center gap-2 rounded-lg border border-border bg-white px-3.5 text-sm font-medium hover:bg-muted"
          >
            <ArrowRight className="size-4" />
            بازگشت
          </Link>
        }
      />

      {error && (
        <p className="mb-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </p>
      )}

      <form onSubmit={submit} className="space-y-4">
        <AdminPanel>
          <h2 className="mb-4 font-semibold">اطلاعات اصلی</h2>
          <div className="grid gap-3 sm:grid-cols-2">
            <AdminInput
              className="sm:col-span-2"
              label="نام محصول"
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
              label="توضیح کوتاه"
              value={form.shortDescription}
              onChange={(e) => setForm({ ...form, shortDescription: e.target.value })}
            />
            <AdminTextarea
              className="sm:col-span-2"
              label="توضیحات کامل"
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              required
            />
          </div>
        </AdminPanel>

        <AdminPanel>
          <h2 className="mb-4 font-semibold">قیمت و موجودی</h2>
          <div className="grid gap-3 sm:grid-cols-3">
            <AdminInput
              label="قیمت"
              numeric
              value={form.price}
              onChange={(e) => setForm({ ...form, price: e.target.value })}
              required
            />
            <AdminInput
              label="قیمت تخفیف"
              numeric
              value={form.discountPrice}
              onChange={(e) => setForm({ ...form, discountPrice: e.target.value })}
            />
            <AdminInput
              label="موجودی"
              numeric
              value={form.stock}
              onChange={(e) => setForm({ ...form, stock: e.target.value })}
            />
            <AdminSelect
              label="دسته"
              value={form.categoryId}
              onValueChange={(categoryId) => setForm({ ...form, categoryId })}
              required
              options={[
                { value: "", label: "انتخاب دسته" },
                ...categories.map((c) => ({ value: c.id, label: c.name })),
              ]}
            />
            <AdminSelect
              className="sm:col-span-2"
              label="برند"
              value={form.brandId}
              onValueChange={(brandId) => setForm({ ...form, brandId })}
              required
              options={[
                { value: "", label: "انتخاب برند" },
                ...brands.map((b) => ({ value: b.id, label: b.name })),
              ]}
            />
          </div>
        </AdminPanel>

        <AdminPanel>
          <ProductImageField
            images={form.images}
            onChange={(images) => setForm({ ...form, images })}
          />
        </AdminPanel>

        <AdminPanel>
          <h2 className="mb-4 font-semibold">جزئیات بیشتر</h2>
          <div className="grid gap-3">
            <AdminInput
              label="تگ‌ها"
              hint="با کاما جدا کنید"
              value={form.tags}
              onChange={(e) => setForm({ ...form, tags: e.target.value })}
            />
            <AdminTextarea
              label="نحوه استفاده"
              value={form.usage}
              onChange={(e) => setForm({ ...form, usage: e.target.value })}
            />
            <AdminInput
              label="لینک دیجی‌کالا"
              dir="ltr"
              className="text-left"
              value={form.digikalaUrl}
              onChange={(e) => setForm({ ...form, digikalaUrl: e.target.value })}
            />
            <div className="flex flex-wrap gap-4">
              <label className="flex items-center gap-2 text-sm">
                <input
                  type="checkbox"
                  checked={form.isBestSeller}
                  onChange={(e) =>
                    setForm({ ...form, isBestSeller: e.target.checked })
                  }
                />
                پرفروش
              </label>
              <label className="flex items-center gap-2 text-sm">
                <input
                  type="checkbox"
                  checked={form.isSpecialOffer}
                  onChange={(e) =>
                    setForm({ ...form, isSpecialOffer: e.target.checked })
                  }
                />
                پیشنهاد ویژه
              </label>
            </div>
          </div>
        </AdminPanel>

        <div className="flex justify-end gap-2">
          <AdminButton type="button" variant="outline" onClick={() => router.push("/admin/products")}>
            انصراف
          </AdminButton>
          <AdminButton type="submit" disabled={saving}>
            <Save className="size-4" />
            {saving ? "در حال ذخیره..." : "ذخیره محصول"}
          </AdminButton>
        </div>
      </form>
    </div>
  );
}
