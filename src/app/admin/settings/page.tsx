"use client";

import { useEffect, useState } from "react";
import { ArrowDown, ArrowUp, Plus, Save, Trash2 } from "lucide-react";
import {
  AdminButton,
  AdminInput,
  AdminPageHeader,
  AdminPanel,
  AdminSelect,
  AdminTextarea,
} from "@/components/admin/AdminUi";
import { AdminImageUpload } from "@/components/admin/AdminImageUpload";
import { api } from "@/lib/api";
import type { HomeSectionConfig, SiteSettings } from "@/lib/catalog";
import { cn } from "@/lib/utils";

const sectionTypeOptions = [
  { value: "hero", label: "اسلایدر هیرو" },
  { value: "categories", label: "دسته‌بندی‌ها" },
  { value: "bento", label: "بنتو" },
  { value: "products", label: "بخش محصولات" },
  { value: "needs", label: "نیازهای کاربری" },
];

const sourceOptions = [
  { value: "bestSeller", label: "پرفروش‌ها" },
  { value: "specialOffer", label: "پیشنهاد ویژه" },
  { value: "category", label: "بر اساس دسته" },
  { value: "brand", label: "بر اساس برند" },
  { value: "manual", label: "اسلاگ دستی" },
];

const TABS = [
  { id: "banner", label: "بنر" },
  { id: "home", label: "صفحه اصلی" },
  { id: "hero", label: "هیرو" },
  { id: "needs", label: "بنتو/نیازها" },
  { id: "contact", label: "تماس" },
  { id: "info", label: "صفحات اطلاعاتی" },
  { id: "faqs", label: "سوالات متداول" },
] as const;

type TabId = (typeof TABS)[number]["id"];

function newId() {
  return `sec-${Date.now().toString(36)}`;
}

export default function AdminSettingsPage() {
  const [settings, setSettings] = useState<SiteSettings | null>(null);
  const [tab, setTab] = useState<TabId>("banner");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    void api<SiteSettings>("/admin/settings")
      .then(setSettings)
      .catch((err: Error) => setError(err.message));
  }, []);

  const updateSection = (index: number, patch: Partial<HomeSectionConfig>) => {
    if (!settings) return;
    const homeSections = settings.homeSections.map((section, i) =>
      i === index ? { ...section, ...patch } : section
    );
    setSettings({ ...settings, homeSections });
  };

  const moveSection = (index: number, dir: -1 | 1) => {
    if (!settings) return;
    const next = [...settings.homeSections];
    const target = index + dir;
    if (target < 0 || target >= next.length) return;
    [next[index], next[target]] = [next[target], next[index]];
    setSettings({ ...settings, homeSections: next });
  };

  const save = async () => {
    if (!settings) return;
    setSaving(true);
    setError("");
    setSaved(false);
    try {
      const next = await api<SiteSettings>("/admin/settings", {
        method: "PATCH",
        body: settings,
      });
      setSettings(next);
      setSaved(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : "خطا در ذخیره");
    } finally {
      setSaving(false);
    }
  };

  if (!settings) {
    return (
      <div className="text-sm text-muted-foreground">
        {error || "در حال بارگذاری تنظیمات..."}
      </div>
    );
  }

  const pages = settings.infoPages;

  return (
    <div className="mx-auto max-w-5xl">
      <AdminPageHeader
        title="تنظیمات صفحات"
        description="بنر، صفحه اصلی سفارشی، بنتو، صفحات اطلاعاتی و سوالات متداول"
        actions={
          <AdminButton onClick={() => void save()} disabled={saving}>
            <Save className="size-4" />
            {saving ? "در حال ذخیره..." : "ذخیره تغییرات"}
          </AdminButton>
        }
      />

      {error && (
        <p className="mb-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </p>
      )}
      {saved && (
        <p className="mb-4 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-700">
          تنظیمات ذخیره شد.
        </p>
      )}

      <div className="mb-4 flex flex-wrap gap-1 rounded-xl border border-border bg-white p-1">
        {TABS.map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setTab(item.id)}
            className={cn(
              "rounded-lg px-3 py-2 text-sm font-medium transition",
              tab === item.id
                ? "bg-primary/10 text-primary"
                : "text-muted-foreground hover:bg-muted hover:text-foreground"
            )}
          >
            {item.label}
          </button>
        ))}
      </div>

      {tab === "banner" ? (
        <AdminPanel>
          <h2 className="mb-4 font-semibold">بنر بالای سایت</h2>
          <label className="mb-3 flex items-center gap-2 text-sm">
            <input
              type="checkbox"
              checked={settings.promoBanner.enabled}
              onChange={(e) =>
                setSettings({
                  ...settings,
                  promoBanner: {
                    ...settings.promoBanner,
                    enabled: e.target.checked,
                  },
                })
              }
            />
            فعال
          </label>
          <div className="grid gap-3 sm:grid-cols-2">
            <AdminInput
              label="متن بنر"
              value={settings.promoBanner.text}
              onChange={(e) =>
                setSettings({
                  ...settings,
                  promoBanner: {
                    ...settings.promoBanner,
                    text: e.target.value,
                  },
                })
              }
            />
            <AdminInput
              label="لینک"
              dir="ltr"
              className="text-left"
              value={settings.promoBanner.href ?? ""}
              onChange={(e) =>
                setSettings({
                  ...settings,
                  promoBanner: {
                    ...settings.promoBanner,
                    href: e.target.value,
                  },
                })
              }
            />
            <AdminInput
              label="متن دکمه"
              value={settings.promoBanner.cta ?? ""}
              onChange={(e) =>
                setSettings({
                  ...settings,
                  promoBanner: {
                    ...settings.promoBanner,
                    cta: e.target.value,
                  },
                })
              }
            />
          </div>
          <div className="mt-3">
            <AdminImageUpload
              label="تصویر بنر"
              value={settings.promoBanner.image ?? ""}
              onChange={(image) =>
                setSettings({
                  ...settings,
                  promoBanner: { ...settings.promoBanner, image },
                })
              }
            />
          </div>
        </AdminPanel>
      ) : null}

      {tab === "home" ? (
        <AdminPanel>
          <div className="mb-4 flex items-center justify-between gap-3">
            <div>
              <h2 className="font-semibold">بخش‌های صفحه اصلی</h2>
              <p className="mt-1 text-xs text-muted-foreground">
                ترتیب، فعال/غیرفعال و محتوای هر سکشن
              </p>
            </div>
            <AdminButton
              type="button"
              variant="outline"
              onClick={() =>
                setSettings({
                  ...settings,
                  homeSections: [
                    ...settings.homeSections,
                    {
                      id: newId(),
                      type: "products",
                      enabled: true,
                      title: "بخش جدید",
                      subtitle: "",
                      source: "category",
                      categorySlug: "",
                      limit: 12,
                      href: "/shop",
                    },
                  ],
                })
              }
            >
              <Plus className="size-4" />
              افزودن بخش
            </AdminButton>
          </div>

          <div className="space-y-4">
            {settings.homeSections.map((section, index) => (
              <div
                key={section.id}
                className="rounded-xl border border-border bg-muted/20 p-4"
              >
                <div className="mb-3 flex flex-wrap items-center gap-2">
                  <label className="flex items-center gap-2 text-sm">
                    <input
                      type="checkbox"
                      checked={section.enabled}
                      onChange={(e) =>
                        updateSection(index, { enabled: e.target.checked })
                      }
                    />
                    فعال
                  </label>
                  <div className="ms-auto flex gap-1">
                    <AdminButton
                      type="button"
                      variant="ghost"
                      onClick={() => moveSection(index, -1)}
                    >
                      <ArrowUp className="size-4" />
                    </AdminButton>
                    <AdminButton
                      type="button"
                      variant="ghost"
                      onClick={() => moveSection(index, 1)}
                    >
                      <ArrowDown className="size-4" />
                    </AdminButton>
                    <AdminButton
                      type="button"
                      variant="danger"
                      onClick={() =>
                        setSettings({
                          ...settings,
                          homeSections: settings.homeSections.filter(
                            (_, i) => i !== index
                          ),
                        })
                      }
                    >
                      <Trash2 className="size-4" />
                    </AdminButton>
                  </div>
                </div>

                <div className="grid gap-3 sm:grid-cols-2">
                  <AdminSelect
                    label="نوع بخش"
                    value={section.type}
                    onValueChange={(type) =>
                      updateSection(index, {
                        type: type as HomeSectionConfig["type"],
                      })
                    }
                    options={sectionTypeOptions}
                  />
                  <AdminInput
                    label="عنوان"
                    value={section.title ?? ""}
                    onChange={(e) =>
                      updateSection(index, { title: e.target.value })
                    }
                  />
                  <AdminInput
                    label="زیرعنوان"
                    value={section.subtitle ?? ""}
                    onChange={(e) =>
                      updateSection(index, { subtitle: e.target.value })
                    }
                  />
                  <AdminInput
                    label="لینک مشاهده همه"
                    dir="ltr"
                    className="text-left"
                    value={section.href ?? ""}
                    onChange={(e) =>
                      updateSection(index, { href: e.target.value })
                    }
                  />
                </div>

                {section.type === "products" ? (
                  <div className="mt-3 grid gap-3 sm:grid-cols-2">
                    <AdminSelect
                      label="منبع محصولات"
                      value={section.source ?? "bestSeller"}
                      onValueChange={(source) =>
                        updateSection(index, {
                          source: source as HomeSectionConfig["source"],
                        })
                      }
                      options={sourceOptions}
                    />
                    <AdminInput
                      label="حداکثر تعداد"
                      numeric
                      value={section.limit ?? 12}
                      onChange={(e) =>
                        updateSection(index, {
                          limit: Number(e.target.value || 12),
                        })
                      }
                    />
                    {section.source === "category" ? (
                      <AdminInput
                        label="اسلاگ دسته"
                        dir="ltr"
                        className="text-left"
                        value={section.categorySlug ?? ""}
                        onChange={(e) =>
                          updateSection(index, {
                            categorySlug: e.target.value,
                          })
                        }
                      />
                    ) : null}
                    {section.source === "brand" ? (
                      <AdminInput
                        label="اسلاگ برند"
                        dir="ltr"
                        className="text-left"
                        value={section.brandSlug ?? ""}
                        onChange={(e) =>
                          updateSection(index, { brandSlug: e.target.value })
                        }
                      />
                    ) : null}
                    {section.source === "manual" ? (
                      <AdminInput
                        label="اسلاگ محصولات (با کاما)"
                        dir="ltr"
                        className="text-left sm:col-span-2"
                        value={(section.productSlugs ?? []).join(", ")}
                        onChange={(e) =>
                          updateSection(index, {
                            productSlugs: e.target.value
                              .split(",")
                              .map((s) => s.trim())
                              .filter(Boolean),
                          })
                        }
                      />
                    ) : null}
                    <label className="flex items-center gap-2 text-sm sm:col-span-2">
                      <input
                        type="checkbox"
                        checked={!!section.showCountdown}
                        onChange={(e) =>
                          updateSection(index, {
                            showCountdown: e.target.checked,
                          })
                        }
                      />
                      نمایش شمارش معکوس
                    </label>
                  </div>
                ) : null}

                {section.type === "bento" ? (
                  <div className="mt-3 space-y-3">
                    <p className="text-sm font-medium">کاشی‌های بنتو</p>
                    {(section.bentoTiles ?? []).map((tile, tileIndex) => (
                      <div
                        key={tile.id}
                        className="rounded-lg border border-border bg-white p-3"
                      >
                        <div className="grid gap-3 sm:grid-cols-2">
                          <AdminInput
                            label="عنوان"
                            value={tile.title}
                            onChange={(e) => {
                              const bentoTiles = [
                                ...(section.bentoTiles ?? []),
                              ];
                              bentoTiles[tileIndex] = {
                                ...tile,
                                title: e.target.value,
                              };
                              updateSection(index, { bentoTiles });
                            }}
                          />
                          <AdminInput
                            label="زیرعنوان"
                            value={tile.subtitle}
                            onChange={(e) => {
                              const bentoTiles = [
                                ...(section.bentoTiles ?? []),
                              ];
                              bentoTiles[tileIndex] = {
                                ...tile,
                                subtitle: e.target.value,
                              };
                              updateSection(index, { bentoTiles });
                            }}
                          />
                          <AdminInput
                            label="لینک"
                            dir="ltr"
                            className="text-left"
                            value={tile.href}
                            onChange={(e) => {
                              const bentoTiles = [
                                ...(section.bentoTiles ?? []),
                              ];
                              bentoTiles[tileIndex] = {
                                ...tile,
                                href: e.target.value,
                              };
                              updateSection(index, { bentoTiles });
                            }}
                          />
                        </div>
                        <div className="mt-3">
                          <AdminImageUpload
                            label="تصویر کاشی"
                            value={tile.image}
                            onChange={(image) => {
                              const bentoTiles = [
                                ...(section.bentoTiles ?? []),
                              ];
                              bentoTiles[tileIndex] = { ...tile, image };
                              updateSection(index, { bentoTiles });
                            }}
                          />
                        </div>
                      </div>
                    ))}
                    <AdminButton
                      type="button"
                      variant="outline"
                      onClick={() =>
                        updateSection(index, {
                          bentoTiles: [
                            ...(section.bentoTiles ?? []),
                            {
                              id: newId(),
                              image: "",
                              title: "کاشی جدید",
                              subtitle: "",
                              href: "/shop",
                            },
                          ],
                        })
                      }
                    >
                      <Plus className="size-4" />
                      افزودن کاشی
                    </AdminButton>
                  </div>
                ) : null}
              </div>
            ))}
          </div>
        </AdminPanel>
      ) : null}

      {tab === "hero" ? (
        <AdminPanel>
          <div className="mb-4 flex items-center justify-between gap-3">
            <h2 className="font-semibold">اسلایدر هیرو</h2>
            <AdminButton
              type="button"
              variant="outline"
              onClick={() =>
                setSettings({
                  ...settings,
                  heroBanners: [
                    ...settings.heroBanners,
                    {
                      id: newId(),
                      image: "",
                      imageAlt: "",
                      href: "/shop",
                      overlay: {
                        badge: "",
                        title: "",
                        description: "",
                        cta: { label: "", href: "" },
                      },
                    },
                  ],
                })
              }
            >
              <Plus className="size-4" />
              افزودن بنر
            </AdminButton>
          </div>
          <div className="space-y-4">
            {settings.heroBanners.map((banner, index) => (
              <div
                key={banner.id}
                className="rounded-xl border border-border bg-muted/20 p-4"
              >
                <div className="mb-3 flex justify-end">
                  <AdminButton
                    type="button"
                    variant="danger"
                    onClick={() =>
                      setSettings({
                        ...settings,
                        heroBanners: settings.heroBanners.filter(
                          (_, i) => i !== index
                        ),
                      })
                    }
                  >
                    <Trash2 className="size-4" />
                  </AdminButton>
                </div>
                <div className="grid gap-3 sm:grid-cols-2">
                  <AdminInput
                    label="متن جایگزین تصویر"
                    value={banner.imageAlt}
                    onChange={(e) => {
                      const heroBanners = [...settings.heroBanners];
                      heroBanners[index] = {
                        ...banner,
                        imageAlt: e.target.value,
                      };
                      setSettings({ ...settings, heroBanners });
                    }}
                  />
                  <AdminInput
                    label="لینک"
                    dir="ltr"
                    className="text-left"
                    value={banner.href ?? ""}
                    onChange={(e) => {
                      const heroBanners = [...settings.heroBanners];
                      heroBanners[index] = {
                        ...banner,
                        href: e.target.value,
                      };
                      setSettings({ ...settings, heroBanners });
                    }}
                  />
                  <AdminInput
                    label="عنوان روی تصویر"
                    value={banner.overlay?.title ?? ""}
                    onChange={(e) => {
                      const heroBanners = [...settings.heroBanners];
                      heroBanners[index] = {
                        ...banner,
                        overlay: {
                          ...banner.overlay,
                          title: e.target.value,
                        },
                      };
                      setSettings({ ...settings, heroBanners });
                    }}
                  />
                  <AdminInput
                    label="نشان"
                    value={banner.overlay?.badge ?? ""}
                    onChange={(e) => {
                      const heroBanners = [...settings.heroBanners];
                      heroBanners[index] = {
                        ...banner,
                        overlay: {
                          ...banner.overlay,
                          badge: e.target.value,
                        },
                      };
                      setSettings({ ...settings, heroBanners });
                    }}
                  />
                  <AdminInput
                    label="توضیح"
                    className="sm:col-span-2"
                    value={banner.overlay?.description ?? ""}
                    onChange={(e) => {
                      const heroBanners = [...settings.heroBanners];
                      heroBanners[index] = {
                        ...banner,
                        overlay: {
                          ...banner.overlay,
                          description: e.target.value,
                        },
                      };
                      setSettings({ ...settings, heroBanners });
                    }}
                  />
                  <AdminInput
                    label="متن دکمه"
                    value={banner.overlay?.cta?.label ?? ""}
                    onChange={(e) => {
                      const heroBanners = [...settings.heroBanners];
                      heroBanners[index] = {
                        ...banner,
                        overlay: {
                          ...banner.overlay,
                          cta: {
                            label: e.target.value,
                            href: banner.overlay?.cta?.href ?? "",
                          },
                        },
                      };
                      setSettings({ ...settings, heroBanners });
                    }}
                  />
                  <AdminInput
                    label="لینک دکمه"
                    dir="ltr"
                    className="text-left"
                    value={banner.overlay?.cta?.href ?? ""}
                    onChange={(e) => {
                      const heroBanners = [...settings.heroBanners];
                      heroBanners[index] = {
                        ...banner,
                        overlay: {
                          ...banner.overlay,
                          cta: {
                            label: banner.overlay?.cta?.label ?? "",
                            href: e.target.value,
                          },
                        },
                      };
                      setSettings({ ...settings, heroBanners });
                    }}
                  />
                </div>
                <div className="mt-3">
                  <AdminImageUpload
                    label="تصویر بنر"
                    value={banner.image}
                    onChange={(image) => {
                      const heroBanners = [...settings.heroBanners];
                      heroBanners[index] = { ...banner, image };
                      setSettings({ ...settings, heroBanners });
                    }}
                  />
                </div>
              </div>
            ))}
          </div>
        </AdminPanel>
      ) : null}

      {tab === "needs" ? (
        <AdminPanel>
          <div className="mb-4 flex items-center justify-between gap-3">
            <h2 className="font-semibold">دسته‌های نیاز</h2>
            <AdminButton
              type="button"
              variant="outline"
              onClick={() =>
                setSettings({
                  ...settings,
                  needCategories: [
                    ...settings.needCategories,
                    {
                      id: newId(),
                      title: "دسته جدید",
                      description: "",
                      icon: "",
                      products: [],
                      color: "",
                    },
                  ],
                })
              }
            >
              <Plus className="size-4" />
              افزودن دسته
            </AdminButton>
          </div>
          <div className="space-y-4">
            {settings.needCategories.map((cat, index) => (
              <div
                key={cat.id}
                className="rounded-xl border border-border bg-muted/20 p-4"
              >
                <div className="mb-3 flex justify-end">
                  <AdminButton
                    type="button"
                    variant="danger"
                    onClick={() =>
                      setSettings({
                        ...settings,
                        needCategories: settings.needCategories.filter(
                          (_, i) => i !== index
                        ),
                      })
                    }
                  >
                    <Trash2 className="size-4" />
                  </AdminButton>
                </div>
                <div className="grid gap-3 sm:grid-cols-2">
                  <AdminInput
                    label="عنوان"
                    value={cat.title}
                    onChange={(e) => {
                      const needCategories = [...settings.needCategories];
                      needCategories[index] = {
                        ...cat,
                        title: e.target.value,
                      };
                      setSettings({ ...settings, needCategories });
                    }}
                  />
                  <AdminInput
                    label="آیکون"
                    value={cat.icon}
                    onChange={(e) => {
                      const needCategories = [...settings.needCategories];
                      needCategories[index] = {
                        ...cat,
                        icon: e.target.value,
                      };
                      setSettings({ ...settings, needCategories });
                    }}
                  />
                  <AdminInput
                    label="توضیح"
                    className="sm:col-span-2"
                    value={cat.description}
                    onChange={(e) => {
                      const needCategories = [...settings.needCategories];
                      needCategories[index] = {
                        ...cat,
                        description: e.target.value,
                      };
                      setSettings({ ...settings, needCategories });
                    }}
                  />
                  <AdminInput
                    label="اسلاگ محصولات (با کاما)"
                    dir="ltr"
                    className="text-left"
                    value={cat.products.join(", ")}
                    onChange={(e) => {
                      const needCategories = [...settings.needCategories];
                      needCategories[index] = {
                        ...cat,
                        products: e.target.value
                          .split(",")
                          .map((s) => s.trim())
                          .filter(Boolean),
                      };
                      setSettings({ ...settings, needCategories });
                    }}
                  />
                  <AdminInput
                    label="رنگ"
                    value={cat.color}
                    onChange={(e) => {
                      const needCategories = [...settings.needCategories];
                      needCategories[index] = {
                        ...cat,
                        color: e.target.value,
                      };
                      setSettings({ ...settings, needCategories });
                    }}
                  />
                </div>
              </div>
            ))}
          </div>
        </AdminPanel>
      ) : null}

      {tab === "contact" ? (
        <AdminPanel>
          <h2 className="mb-2 font-semibold">اطلاعات تماس</h2>
          <div className="grid gap-3 sm:grid-cols-2">
            {(
              [
                ["phone", "تلفن نمایشی"],
                ["phoneTel", "تلفن لینک"],
                ["email", "ایمیل"],
                ["hours", "ساعات کاری"],
                ["office", "دفتر"],
                ["warehouse", "انبار"],
              ] as const
            ).map(([key, label]) => (
              <AdminInput
                key={key}
                label={label}
                value={settings.contact[key]}
                onChange={(e) =>
                  setSettings({
                    ...settings,
                    contact: { ...settings.contact, [key]: e.target.value },
                  })
                }
              />
            ))}
          </div>
        </AdminPanel>
      ) : null}

      {tab === "info" ? (
        <AdminPanel>
          <h2 className="mb-4 font-semibold">صفحات اطلاعاتی</h2>
          <div className="space-y-8">
            <section className="space-y-3">
              <h3 className="text-sm font-semibold text-muted-foreground">
                درباره ما
              </h3>
              <div className="grid gap-3 sm:grid-cols-2">
                <AdminInput
                  label="عنوان"
                  value={pages.about.title}
                  onChange={(e) =>
                    setSettings({
                      ...settings,
                      infoPages: {
                        ...pages,
                        about: { ...pages.about, title: e.target.value },
                      },
                    })
                  }
                />
                <AdminInput
                  label="توضیح کوتاه"
                  value={pages.about.description}
                  onChange={(e) =>
                    setSettings({
                      ...settings,
                      infoPages: {
                        ...pages,
                        about: {
                          ...pages.about,
                          description: e.target.value,
                        },
                      },
                    })
                  }
                />
              </div>
              <AdminTextarea
                label="متن معرفی"
                value={pages.about.intro}
                onChange={(e) =>
                  setSettings({
                    ...settings,
                    infoPages: {
                      ...pages,
                      about: { ...pages.about, intro: e.target.value },
                    },
                  })
                }
              />
              <AdminTextarea
                label="متن پایانی"
                value={pages.about.footer}
                onChange={(e) =>
                  setSettings({
                    ...settings,
                    infoPages: {
                      ...pages,
                      about: { ...pages.about, footer: e.target.value },
                    },
                  })
                }
              />

              <div>
                <div className="mb-2 flex items-center justify-between">
                  <p className="text-sm font-medium">آمار</p>
                  <AdminButton
                    type="button"
                    variant="outline"
                    onClick={() =>
                      setSettings({
                        ...settings,
                        infoPages: {
                          ...pages,
                          about: {
                            ...pages.about,
                            stats: [
                              ...pages.about.stats,
                              { value: "", label: "" },
                            ],
                          },
                        },
                      })
                    }
                  >
                    <Plus className="size-4" />
                    افزودن
                  </AdminButton>
                </div>
                <div className="space-y-2">
                  {pages.about.stats.map((stat, i) => (
                    <div key={i} className="flex flex-wrap items-end gap-2">
                      <AdminInput
                        label="مقدار"
                        className="min-w-[120px] flex-1"
                        value={stat.value}
                        onChange={(e) => {
                          const stats = [...pages.about.stats];
                          stats[i] = { ...stat, value: e.target.value };
                          setSettings({
                            ...settings,
                            infoPages: {
                              ...pages,
                              about: { ...pages.about, stats },
                            },
                          });
                        }}
                      />
                      <AdminInput
                        label="برچسب"
                        className="min-w-[120px] flex-1"
                        value={stat.label}
                        onChange={(e) => {
                          const stats = [...pages.about.stats];
                          stats[i] = { ...stat, label: e.target.value };
                          setSettings({
                            ...settings,
                            infoPages: {
                              ...pages,
                              about: { ...pages.about, stats },
                            },
                          });
                        }}
                      />
                      <AdminButton
                        type="button"
                        variant="danger"
                        onClick={() =>
                          setSettings({
                            ...settings,
                            infoPages: {
                              ...pages,
                              about: {
                                ...pages.about,
                                stats: pages.about.stats.filter(
                                  (_, j) => j !== i
                                ),
                              },
                            },
                          })
                        }
                      >
                        <Trash2 className="size-4" />
                      </AdminButton>
                    </div>
                  ))}
                </div>
              </div>

              <div>
                <div className="mb-2 flex items-center justify-between">
                  <p className="text-sm font-medium">ارزش‌ها</p>
                  <AdminButton
                    type="button"
                    variant="outline"
                    onClick={() =>
                      setSettings({
                        ...settings,
                        infoPages: {
                          ...pages,
                          about: {
                            ...pages.about,
                            values: [
                              ...pages.about.values,
                              { title: "", text: "" },
                            ],
                          },
                        },
                      })
                    }
                  >
                    <Plus className="size-4" />
                    افزودن
                  </AdminButton>
                </div>
                <div className="space-y-2">
                  {pages.about.values.map((item, i) => (
                    <div
                      key={i}
                      className="rounded-lg border border-border bg-muted/10 p-3"
                    >
                      <div className="mb-2 flex justify-end">
                        <AdminButton
                          type="button"
                          variant="danger"
                          onClick={() =>
                            setSettings({
                              ...settings,
                              infoPages: {
                                ...pages,
                                about: {
                                  ...pages.about,
                                  values: pages.about.values.filter(
                                    (_, j) => j !== i
                                  ),
                                },
                              },
                            })
                          }
                        >
                          <Trash2 className="size-4" />
                        </AdminButton>
                      </div>
                      <div className="grid gap-3">
                        <AdminInput
                          label="عنوان"
                          value={item.title}
                          onChange={(e) => {
                            const values = [...pages.about.values];
                            values[i] = { ...item, title: e.target.value };
                            setSettings({
                              ...settings,
                              infoPages: {
                                ...pages,
                                about: { ...pages.about, values },
                              },
                            });
                          }}
                        />
                        <AdminTextarea
                          label="متن"
                          value={item.text}
                          onChange={(e) => {
                            const values = [...pages.about.values];
                            values[i] = { ...item, text: e.target.value };
                            setSettings({
                              ...settings,
                              infoPages: {
                                ...pages,
                                about: { ...pages.about, values },
                              },
                            });
                          }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </section>

            <section className="space-y-3">
              <h3 className="text-sm font-semibold text-muted-foreground">
                تماس با ما (صفحه)
              </h3>
              <div className="grid gap-3 sm:grid-cols-2">
                <AdminInput
                  label="عنوان"
                  value={pages.contact.title}
                  onChange={(e) =>
                    setSettings({
                      ...settings,
                      infoPages: {
                        ...pages,
                        contact: { ...pages.contact, title: e.target.value },
                      },
                    })
                  }
                />
                <AdminInput
                  label="توضیح"
                  value={pages.contact.description}
                  onChange={(e) =>
                    setSettings({
                      ...settings,
                      infoPages: {
                        ...pages,
                        contact: {
                          ...pages.contact,
                          description: e.target.value,
                        },
                      },
                    })
                  }
                />
              </div>
            </section>

            <section className="space-y-3">
              <h3 className="text-sm font-semibold text-muted-foreground">
                نحوه سفارش
              </h3>
              <div className="grid gap-3 sm:grid-cols-2">
                <AdminInput
                  label="عنوان"
                  value={pages.howToOrder.title}
                  onChange={(e) =>
                    setSettings({
                      ...settings,
                      infoPages: {
                        ...pages,
                        howToOrder: {
                          ...pages.howToOrder,
                          title: e.target.value,
                        },
                      },
                    })
                  }
                />
                <AdminInput
                  label="توضیح"
                  value={pages.howToOrder.description}
                  onChange={(e) =>
                    setSettings({
                      ...settings,
                      infoPages: {
                        ...pages,
                        howToOrder: {
                          ...pages.howToOrder,
                          description: e.target.value,
                        },
                      },
                    })
                  }
                />
              </div>
              <div className="mb-2 flex items-center justify-between">
                <p className="text-sm font-medium">مراحل</p>
                <AdminButton
                  type="button"
                  variant="outline"
                  onClick={() =>
                    setSettings({
                      ...settings,
                      infoPages: {
                        ...pages,
                        howToOrder: {
                          ...pages.howToOrder,
                          steps: [
                            ...pages.howToOrder.steps,
                            { title: "", text: "" },
                          ],
                        },
                      },
                    })
                  }
                >
                  <Plus className="size-4" />
                  افزودن مرحله
                </AdminButton>
              </div>
              <div className="space-y-2">
                {pages.howToOrder.steps.map((step, i) => (
                  <div
                    key={i}
                    className="rounded-lg border border-border bg-muted/10 p-3"
                  >
                    <div className="mb-2 flex justify-end">
                      <AdminButton
                        type="button"
                        variant="danger"
                        onClick={() =>
                          setSettings({
                            ...settings,
                            infoPages: {
                              ...pages,
                              howToOrder: {
                                ...pages.howToOrder,
                                steps: pages.howToOrder.steps.filter(
                                  (_, j) => j !== i
                                ),
                              },
                            },
                          })
                        }
                      >
                        <Trash2 className="size-4" />
                      </AdminButton>
                    </div>
                    <div className="grid gap-3">
                      <AdminInput
                        label="عنوان"
                        value={step.title}
                        onChange={(e) => {
                          const steps = [...pages.howToOrder.steps];
                          steps[i] = { ...step, title: e.target.value };
                          setSettings({
                            ...settings,
                            infoPages: {
                              ...pages,
                              howToOrder: { ...pages.howToOrder, steps },
                            },
                          });
                        }}
                      />
                      <AdminTextarea
                        label="متن"
                        value={step.text}
                        onChange={(e) => {
                          const steps = [...pages.howToOrder.steps];
                          steps[i] = { ...step, text: e.target.value };
                          setSettings({
                            ...settings,
                            infoPages: {
                              ...pages,
                              howToOrder: { ...pages.howToOrder, steps },
                            },
                          });
                        }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </section>

            <section className="space-y-3">
              <h3 className="text-sm font-semibold text-muted-foreground">
                ارسال
              </h3>
              <div className="grid gap-3 sm:grid-cols-2">
                <AdminInput
                  label="عنوان"
                  value={pages.shipping.title}
                  onChange={(e) =>
                    setSettings({
                      ...settings,
                      infoPages: {
                        ...pages,
                        shipping: {
                          ...pages.shipping,
                          title: e.target.value,
                        },
                      },
                    })
                  }
                />
                <AdminInput
                  label="توضیح"
                  value={pages.shipping.description}
                  onChange={(e) =>
                    setSettings({
                      ...settings,
                      infoPages: {
                        ...pages,
                        shipping: {
                          ...pages.shipping,
                          description: e.target.value,
                        },
                      },
                    })
                  }
                />
              </div>
              <AdminTextarea
                label="نکته"
                value={pages.shipping.note}
                onChange={(e) =>
                  setSettings({
                    ...settings,
                    infoPages: {
                      ...pages,
                      shipping: {
                        ...pages.shipping,
                        note: e.target.value,
                      },
                    },
                  })
                }
              />
              <div className="mb-2 flex items-center justify-between">
                <p className="text-sm font-medium">روش‌های ارسال</p>
                <AdminButton
                  type="button"
                  variant="outline"
                  onClick={() =>
                    setSettings({
                      ...settings,
                      infoPages: {
                        ...pages,
                        shipping: {
                          ...pages.shipping,
                          methods: [
                            ...pages.shipping.methods,
                            {
                              id: newId(),
                              name: "",
                              price: 0,
                              duration: "",
                            },
                          ],
                        },
                      },
                    })
                  }
                >
                  <Plus className="size-4" />
                  افزودن روش
                </AdminButton>
              </div>
              <div className="space-y-2">
                {pages.shipping.methods.map((method, i) => (
                  <div
                    key={method.id}
                    className="rounded-lg border border-border bg-muted/10 p-3"
                  >
                    <div className="mb-2 flex justify-end">
                      <AdminButton
                        type="button"
                        variant="danger"
                        onClick={() =>
                          setSettings({
                            ...settings,
                            infoPages: {
                              ...pages,
                              shipping: {
                                ...pages.shipping,
                                methods: pages.shipping.methods.filter(
                                  (_, j) => j !== i
                                ),
                              },
                            },
                          })
                        }
                      >
                        <Trash2 className="size-4" />
                      </AdminButton>
                    </div>
                    <div className="grid gap-3 sm:grid-cols-2">
                      <AdminInput
                        label="نام"
                        value={method.name}
                        onChange={(e) => {
                          const methods = [...pages.shipping.methods];
                          methods[i] = { ...method, name: e.target.value };
                          setSettings({
                            ...settings,
                            infoPages: {
                              ...pages,
                              shipping: { ...pages.shipping, methods },
                            },
                          });
                        }}
                      />
                      <AdminInput
                        label="مدت زمان"
                        value={method.duration}
                        onChange={(e) => {
                          const methods = [...pages.shipping.methods];
                          methods[i] = {
                            ...method,
                            duration: e.target.value,
                          };
                          setSettings({
                            ...settings,
                            infoPages: {
                              ...pages,
                              shipping: { ...pages.shipping, methods },
                            },
                          });
                        }}
                      />
                      <AdminInput
                        label="قیمت"
                        numeric
                        value={method.price}
                        onChange={(e) => {
                          const methods = [...pages.shipping.methods];
                          methods[i] = {
                            ...method,
                            price: Number(e.target.value || 0),
                          };
                          setSettings({
                            ...settings,
                            infoPages: {
                              ...pages,
                              shipping: { ...pages.shipping, methods },
                            },
                          });
                        }}
                      />
                      <AdminInput
                        label="حداقل سفارش (اختیاری)"
                        numeric
                        value={method.minOrder ?? ""}
                        onChange={(e) => {
                          const methods = [...pages.shipping.methods];
                          const raw = e.target.value.trim();
                          methods[i] = {
                            ...method,
                            minOrder: raw
                              ? Number(raw)
                              : undefined,
                          };
                          setSettings({
                            ...settings,
                            infoPages: {
                              ...pages,
                              shipping: { ...pages.shipping, methods },
                            },
                          });
                        }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </section>

            <section className="space-y-3">
              <h3 className="text-sm font-semibold text-muted-foreground">
                قوانین و مقررات
              </h3>
              <div className="grid gap-3 sm:grid-cols-2">
                <AdminInput
                  label="عنوان"
                  value={pages.terms.title}
                  onChange={(e) =>
                    setSettings({
                      ...settings,
                      infoPages: {
                        ...pages,
                        terms: { ...pages.terms, title: e.target.value },
                      },
                    })
                  }
                />
                <AdminInput
                  label="توضیح"
                  value={pages.terms.description}
                  onChange={(e) =>
                    setSettings({
                      ...settings,
                      infoPages: {
                        ...pages,
                        terms: {
                          ...pages.terms,
                          description: e.target.value,
                        },
                      },
                    })
                  }
                />
              </div>
              <div className="mb-2 flex items-center justify-between">
                <p className="text-sm font-medium">مقالات</p>
                <AdminButton
                  type="button"
                  variant="outline"
                  onClick={() =>
                    setSettings({
                      ...settings,
                      infoPages: {
                        ...pages,
                        terms: {
                          ...pages.terms,
                          articles: [
                            ...pages.terms.articles,
                            { title: "", text: "" },
                          ],
                        },
                      },
                    })
                  }
                >
                  <Plus className="size-4" />
                  افزودن مقاله
                </AdminButton>
              </div>
              <div className="space-y-2">
                {pages.terms.articles.map((article, i) => (
                  <div
                    key={i}
                    className="rounded-lg border border-border bg-muted/10 p-3"
                  >
                    <div className="mb-2 flex justify-end">
                      <AdminButton
                        type="button"
                        variant="danger"
                        onClick={() =>
                          setSettings({
                            ...settings,
                            infoPages: {
                              ...pages,
                              terms: {
                                ...pages.terms,
                                articles: pages.terms.articles.filter(
                                  (_, j) => j !== i
                                ),
                              },
                            },
                          })
                        }
                      >
                        <Trash2 className="size-4" />
                      </AdminButton>
                    </div>
                    <div className="grid gap-3">
                      <AdminInput
                        label="عنوان"
                        value={article.title}
                        onChange={(e) => {
                          const articles = [...pages.terms.articles];
                          articles[i] = {
                            ...article,
                            title: e.target.value,
                          };
                          setSettings({
                            ...settings,
                            infoPages: {
                              ...pages,
                              terms: { ...pages.terms, articles },
                            },
                          });
                        }}
                      />
                      <AdminTextarea
                        label="متن"
                        value={article.text}
                        onChange={(e) => {
                          const articles = [...pages.terms.articles];
                          articles[i] = {
                            ...article,
                            text: e.target.value,
                          };
                          setSettings({
                            ...settings,
                            infoPages: {
                              ...pages,
                              terms: { ...pages.terms, articles },
                            },
                          });
                        }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </section>

            <section className="space-y-3">
              <h3 className="text-sm font-semibold text-muted-foreground">
                شرایط بازگشت کالا
              </h3>
              <div className="grid gap-3 sm:grid-cols-2">
                <AdminInput
                  label="عنوان"
                  value={pages.rules.title}
                  onChange={(e) =>
                    setSettings({
                      ...settings,
                      infoPages: {
                        ...pages,
                        rules: { ...pages.rules, title: e.target.value },
                      },
                    })
                  }
                />
                <AdminInput
                  label="توضیح"
                  value={pages.rules.description}
                  onChange={(e) =>
                    setSettings({
                      ...settings,
                      infoPages: {
                        ...pages,
                        rules: {
                          ...pages.rules,
                          description: e.target.value,
                        },
                      },
                    })
                  }
                />
                <AdminInput
                  label="روزها"
                  value={pages.rules.days}
                  onChange={(e) =>
                    setSettings({
                      ...settings,
                      infoPages: {
                        ...pages,
                        rules: { ...pages.rules, days: e.target.value },
                      },
                    })
                  }
                />
              </div>
              <AdminTextarea
                label="مقدمه"
                value={pages.rules.intro}
                onChange={(e) =>
                  setSettings({
                    ...settings,
                    infoPages: {
                      ...pages,
                      rules: { ...pages.rules, intro: e.target.value },
                    },
                  })
                }
              />
              <AdminTextarea
                label="نکته ارسال"
                value={pages.rules.shippingNote}
                onChange={(e) =>
                  setSettings({
                    ...settings,
                    infoPages: {
                      ...pages,
                      rules: {
                        ...pages.rules,
                        shippingNote: e.target.value,
                      },
                    },
                  })
                }
              />
              <AdminTextarea
                label="نکته بازگشت وجه"
                value={pages.rules.refundNote}
                onChange={(e) =>
                  setSettings({
                    ...settings,
                    infoPages: {
                      ...pages,
                      rules: {
                        ...pages.rules,
                        refundNote: e.target.value,
                      },
                    },
                  })
                }
              />
              <div>
                <div className="mb-2 flex items-center justify-between">
                  <p className="text-sm font-medium">شرایط</p>
                  <AdminButton
                    type="button"
                    variant="outline"
                    onClick={() =>
                      setSettings({
                        ...settings,
                        infoPages: {
                          ...pages,
                          rules: {
                            ...pages.rules,
                            conditions: [...pages.rules.conditions, ""],
                          },
                        },
                      })
                    }
                  >
                    <Plus className="size-4" />
                    افزودن شرط
                  </AdminButton>
                </div>
                <div className="space-y-2">
                  {pages.rules.conditions.map((condition, i) => (
                    <div key={i} className="flex items-end gap-2">
                      <AdminInput
                        label={`شرط ${i + 1}`}
                        className="flex-1"
                        value={condition}
                        onChange={(e) => {
                          const conditions = [...pages.rules.conditions];
                          conditions[i] = e.target.value;
                          setSettings({
                            ...settings,
                            infoPages: {
                              ...pages,
                              rules: { ...pages.rules, conditions },
                            },
                          });
                        }}
                      />
                      <AdminButton
                        type="button"
                        variant="danger"
                        onClick={() =>
                          setSettings({
                            ...settings,
                            infoPages: {
                              ...pages,
                              rules: {
                                ...pages.rules,
                                conditions: pages.rules.conditions.filter(
                                  (_, j) => j !== i
                                ),
                              },
                            },
                          })
                        }
                      >
                        <Trash2 className="size-4" />
                      </AdminButton>
                    </div>
                  ))}
                </div>
              </div>
            </section>

            <section className="space-y-3">
              <h3 className="text-sm font-semibold text-muted-foreground">
                سوالات متداول (صفحه)
              </h3>
              <div className="grid gap-3 sm:grid-cols-2">
                <AdminInput
                  label="عنوان"
                  value={pages.faq.title}
                  onChange={(e) =>
                    setSettings({
                      ...settings,
                      infoPages: {
                        ...pages,
                        faq: { ...pages.faq, title: e.target.value },
                      },
                    })
                  }
                />
                <AdminInput
                  label="توضیح"
                  value={pages.faq.description}
                  onChange={(e) =>
                    setSettings({
                      ...settings,
                      infoPages: {
                        ...pages,
                        faq: {
                          ...pages.faq,
                          description: e.target.value,
                        },
                      },
                    })
                  }
                />
              </div>
            </section>
          </div>
        </AdminPanel>
      ) : null}

      {tab === "faqs" ? (
        <AdminPanel>
          <div className="mb-4 flex items-center justify-between gap-3">
            <h2 className="font-semibold">سوالات متداول</h2>
            <AdminButton
              type="button"
              variant="outline"
              onClick={() =>
                setSettings({
                  ...settings,
                  faqs: [...settings.faqs, { q: "", a: "" }],
                })
              }
            >
              <Plus className="size-4" />
              افزودن سوال
            </AdminButton>
          </div>
          <div className="space-y-4">
            {settings.faqs.map((faq, index) => (
              <div
                key={index}
                className="rounded-xl border border-border bg-muted/20 p-4"
              >
                <div className="mb-3 flex justify-end">
                  <AdminButton
                    type="button"
                    variant="danger"
                    onClick={() =>
                      setSettings({
                        ...settings,
                        faqs: settings.faqs.filter((_, i) => i !== index),
                      })
                    }
                  >
                    <Trash2 className="size-4" />
                  </AdminButton>
                </div>
                <div className="grid gap-3">
                  <AdminInput
                    label="سوال"
                    value={faq.q}
                    onChange={(e) => {
                      const faqs = [...settings.faqs];
                      faqs[index] = { ...faq, q: e.target.value };
                      setSettings({ ...settings, faqs });
                    }}
                  />
                  <AdminTextarea
                    label="پاسخ"
                    value={faq.a}
                    onChange={(e) => {
                      const faqs = [...settings.faqs];
                      faqs[index] = { ...faq, a: e.target.value };
                      setSettings({ ...settings, faqs });
                    }}
                  />
                </div>
              </div>
            ))}
          </div>
        </AdminPanel>
      ) : null}
    </div>
  );
}
