"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { Modal, BottomSheet } from "@/components/ui/Modal";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/Button";
import { Checkbox } from "@/components/ui/checkbox";
import { useUser } from "@/context/UserContext";
import { useToast } from "@/context/ToastContext";
import type { UserAddress, Order } from "@/types";
import { formatPrice, formatDate } from "@/lib/format";
import { Badge } from "@/components/ui/Badge";
import { Truck, CheckCircle2, Clock } from "lucide-react";

function useIsMobile() {
  const [isMobile, setIsMobile] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia("(max-width: 767px)");
    setIsMobile(mq.matches);
    const handler = (e: MediaQueryListEvent) => setIsMobile(e.matches);
    mq.addEventListener("change", handler);
    return () => mq.removeEventListener("change", handler);
  }, []);
  return isMobile;
}

function ResponsiveDialog({
  open,
  onOpenChange,
  title,
  children,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  children: React.ReactNode;
}) {
  const isMobile = useIsMobile();
  if (isMobile) {
    return (
      <BottomSheet open={open} onOpenChange={onOpenChange} title={title}>
        {children}
      </BottomSheet>
    );
  }
  return (
    <Modal open={open} onOpenChange={onOpenChange} title={title}>
      {children}
    </Modal>
  );
}

export function ProfileEditDialog({
  open,
  onOpenChange,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const { profile, updateProfile } = useUser();
  const { showToast } = useToast();
  const [form, setForm] = useState(profile);

  useEffect(() => {
    if (open) setForm(profile);
  }, [open, profile]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    updateProfile(form);
    showToast("اطلاعات با موفقیت ذخیره شد");
    onOpenChange(false);
  };

  return (
    <ResponsiveDialog open={open} onOpenChange={onOpenChange} title="ویرایش اطلاعات">
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="space-y-2">
          <Label htmlFor="name">نام و نام خانوادگی</Label>
          <Input id="name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
        </div>
        <div className="space-y-2">
          <Label htmlFor="email">ایمیل</Label>
          <Input id="email" type="email" dir="ltr" className="text-left" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} required />
        </div>
        <div className="space-y-2">
          <Label htmlFor="phone">شماره تماس</Label>
          <Input id="phone" type="tel" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} required />
        </div>
        <Button type="submit" className="w-full" size="lg">ذخیره تغییرات</Button>
      </form>
    </ResponsiveDialog>
  );
}

const emptyAddress: Omit<UserAddress, "id"> = {
  title: "",
  fullName: "",
  phone: "",
  province: "تهران",
  city: "",
  address: "",
  postalCode: "",
  isDefault: false,
};

export function AddressFormDialog({
  open,
  onOpenChange,
  editAddress,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  editAddress?: UserAddress | null;
}) {
  const { addAddress, updateAddress } = useUser();
  const { showToast } = useToast();
  const [form, setForm] = useState(emptyAddress);

  useEffect(() => {
    if (open) {
      setForm(editAddress ?? emptyAddress);
    }
  }, [open, editAddress]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (editAddress) {
      updateAddress(editAddress.id, form);
      showToast("آدرس ویرایش شد");
    } else {
      addAddress(form);
      showToast("آدرس جدید اضافه شد");
    }
    onOpenChange(false);
  };

  return (
    <ResponsiveDialog open={open} onOpenChange={onOpenChange} title={editAddress ? "ویرایش آدرس" : "آدرس جدید"}>
      <form onSubmit={handleSubmit} className="space-y-3">
        <div className="grid grid-cols-2 gap-3">
          <div className="col-span-2 space-y-2 sm:col-span-1">
            <Label>عنوان آدرس</Label>
            <Input placeholder="منزل، محل کار..." value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} required />
          </div>
          <div className="col-span-2 space-y-2 sm:col-span-1">
            <Label>نام گیرنده</Label>
            <Input value={form.fullName} onChange={(e) => setForm({ ...form, fullName: e.target.value })} required />
          </div>
        </div>
        <div className="space-y-2">
          <Label>شماره تماس</Label>
          <Input type="tel" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} required />
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div className="space-y-2">
            <Label>استان</Label>
            <Input value={form.province} onChange={(e) => setForm({ ...form, province: e.target.value })} required />
          </div>
          <div className="space-y-2">
            <Label>شهر</Label>
            <Input value={form.city} onChange={(e) => setForm({ ...form, city: e.target.value })} required />
          </div>
        </div>
        <div className="space-y-2">
          <Label>آدرس کامل</Label>
          <Input value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} required />
        </div>
        <div className="space-y-2">
          <Label>کد پستی</Label>
          <Input value={form.postalCode} onChange={(e) => setForm({ ...form, postalCode: e.target.value })} required />
        </div>
        <label className="flex items-center gap-2 text-sm">
          <Checkbox checked={form.isDefault} onCheckedChange={(c) => setForm({ ...form, isDefault: c === true })} />
          تنظیم به‌عنوان آدرس پیش‌فرض
        </label>
        <Button type="submit" className="w-full" size="lg">{editAddress ? "ذخیره تغییرات" : "افزودن آدرس"}</Button>
      </form>
    </ResponsiveDialog>
  );
}

const orderSteps = [
  { key: "processing", label: "پردازش", icon: Clock },
  { key: "shipped", label: "ارسال", icon: Truck },
  { key: "delivered", label: "تحویل", icon: CheckCircle2 },
];

export function OrderDetailDialog({
  open,
  onOpenChange,
  order,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  order: Order | null;
}) {
  if (!order) return null;

  const stepIndex =
    order.status === "delivered" ? 2 : order.status === "shipped" ? 1 : 0;

  return (
    <ResponsiveDialog open={open} onOpenChange={onOpenChange} title={`جزئیات ${order.id}`}>
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <span className="text-sm text-muted-foreground">{formatDate(order.date)}</span>
          <Badge variant={order.status === "delivered" ? "success" : "default"}>
            {order.status === "delivered"
              ? "تحویل شده"
              : order.status === "shipped"
                ? "ارسال شده"
                : "در حال پردازش"}
          </Badge>
        </div>

        <div className="flex items-center justify-between gap-2">
          {orderSteps.map((step, i) => {
            const Icon = step.icon;
            const active = i <= stepIndex;
            return (
              <div key={step.key} className="flex flex-1 flex-col items-center gap-1">
                <div
                  className={`flex size-9 items-center justify-center rounded-full ${active ? "bg-primary text-white" : "bg-muted text-muted-foreground"}`}
                >
                  <Icon className="size-4" />
                </div>
                <span
                  className={`text-[10px] sm:text-xs ${active ? "font-medium text-primary" : "text-muted-foreground"}`}
                >
                  {step.label}
                </span>
              </div>
            );
          })}
        </div>

        {order.trackingCode && (
          <div className="rounded-xl bg-muted/50 p-3 text-sm">
            <span className="text-muted-foreground">کد پیگیری: </span>
            <span className="font-medium" dir="ltr">
              {order.trackingCode}
            </span>
          </div>
        )}

        <div className="space-y-2">
          <h3 className="text-sm font-semibold">محصولات سفارش</h3>
          {order.items.length === 0 ? (
            <p className="text-sm text-muted-foreground">محصولی ثبت نشده است.</p>
          ) : (
            <div className="space-y-2">
              {order.items.map(({ product, quantity }) => {
                const unitPrice = product.discountPrice ?? product.price;
                return (
                  <div
                    key={product.id}
                    className="flex gap-3 rounded-xl border border-border/50 p-2.5"
                  >
                    <div className="relative size-14 shrink-0 overflow-hidden rounded-lg bg-muted sm:size-16">
                      <Image
                        src={product.images[0]}
                        alt={product.name}
                        fill
                        className="object-cover"
                        sizes="64px"
                      />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="line-clamp-2 text-sm font-medium leading-snug">{product.name}</p>
                      <p className="mt-0.5 text-xs text-muted-foreground">{product.brand}</p>
                      <div className="mt-1 flex items-center justify-between gap-2 text-xs sm:text-sm">
                        <span className="text-muted-foreground">تعداد: {quantity}</span>
                        <span className="font-semibold text-primary">
                          {formatPrice(unitPrice * quantity)}
                        </span>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        <div className="flex items-center justify-between border-t border-border pt-3">
          <span className="font-medium">مبلغ کل</span>
          <span className="text-lg font-bold text-primary">{formatPrice(order.total)}</span>
        </div>

        <Button variant="outline" className="w-full" onClick={() => onOpenChange(false)}>
          بستن
        </Button>
      </div>
    </ResponsiveDialog>
  );
}

export function WalletTopUpDialog({
  open,
  onOpenChange,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const { topUpWallet } = useUser();
  const { showToast } = useToast();
  const [amount, setAmount] = useState("100000");

  const presets = [100000, 250000, 500000, 1000000];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const value = Number(amount);
    if (value < 10000) {
      showToast("حداقل مبلغ ۱۰,۰۰۰ تومان است", "info");
      return;
    }
    topUpWallet(value);
    showToast("کیف پول با موفقیت شارژ شد");
    onOpenChange(false);
  };

  return (
    <ResponsiveDialog open={open} onOpenChange={onOpenChange} title="افزایش اعتبار">
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="flex flex-wrap gap-2">
          {presets.map((p) => (
            <button
              key={p}
              type="button"
              onClick={() => setAmount(String(p))}
              className={`rounded-xl border px-3 py-2 text-xs font-medium transition-colors sm:text-sm ${amount === String(p) ? "border-primary bg-primary/10 text-primary" : "border-border hover:bg-muted"}`}
            >
              {formatPrice(p)}
            </button>
          ))}
        </div>
        <div className="space-y-2">
          <Label>مبلغ (تومان)</Label>
          <Input type="number" dir="ltr" className="text-left" value={amount} onChange={(e) => setAmount(e.target.value)} min={10000} step={10000} required />
        </div>
        <Button type="submit" className="w-full" size="lg">پرداخت و شارژ</Button>
      </form>
    </ResponsiveDialog>
  );
}

export function PasswordChangeDialog({
  open,
  onOpenChange,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const { showToast } = useToast();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    showToast("رمز عبور با موفقیت تغییر کرد");
    onOpenChange(false);
  };

  return (
    <ResponsiveDialog open={open} onOpenChange={onOpenChange} title="تغییر رمز عبور">
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="space-y-2">
          <Label>رمز عبور فعلی</Label>
          <Input type="password" required />
        </div>
        <div className="space-y-2">
          <Label>رمز عبور جدید</Label>
          <Input type="password" minLength={6} required />
        </div>
        <div className="space-y-2">
          <Label>تکرار رمز عبور</Label>
          <Input type="password" minLength={6} required />
        </div>
        <Button type="submit" className="w-full" size="lg">تغییر رمز</Button>
      </form>
    </ResponsiveDialog>
  );
}

export function DeleteConfirmDialog({
  open,
  onOpenChange,
  title,
  description,
  onConfirm,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  description: string;
  onConfirm: () => void;
}) {
  return (
    <ResponsiveDialog open={open} onOpenChange={onOpenChange} title={title}>
      <p className="mb-4 text-sm text-muted-foreground">{description}</p>
      <div className="flex gap-3">
        <Button variant="outline" className="flex-1" onClick={() => onOpenChange(false)}>انصراف</Button>
        <Button variant="destructive" className="flex-1" onClick={() => { onConfirm(); onOpenChange(false); }}>حذف</Button>
      </div>
    </ResponsiveDialog>
  );
}
