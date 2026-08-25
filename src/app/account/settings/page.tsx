"use client";

import { useState } from "react";
import { AccountLayout } from "@/components/account/AccountLayout";
import { PasswordChangeDialog } from "@/components/account/AccountDialogs";
import { useUser } from "@/context/UserContext";
import { useToast } from "@/context/ToastContext";
import { Button } from "@/components/ui/Button";
import { Checkbox } from "@/components/ui/checkbox";

export default function SettingsPage() {
  const { settings, updateSettings } = useUser();
  const { showToast } = useToast();
  const [passwordOpen, setPasswordOpen] = useState(false);

  return (
    <AccountLayout title="تنظیمات">
      <div className="rounded-2xl border border-border/50 bg-card p-4 sm:p-5 md:p-6">
        <h2 className="mb-5 hidden text-lg font-bold lg:block">تنظیمات</h2>
        <div className="space-y-3">
          <label className="flex cursor-pointer items-center justify-between gap-3 rounded-xl border border-border/50 p-3.5 sm:p-4">
            <div className="min-w-0">
              <p className="text-sm font-medium">اعلان‌های پیامکی</p>
              <p className="text-xs text-muted-foreground">دریافت وضعیت سفارش</p>
            </div>
            <Checkbox
              checked={settings.smsNotifications}
              onCheckedChange={(c) => {
                updateSettings({ smsNotifications: c === true });
                showToast("تنظیمات ذخیره شد", "info");
              }}
            />
          </label>
          <label className="flex cursor-pointer items-center justify-between gap-3 rounded-xl border border-border/50 p-3.5 sm:p-4">
            <div className="min-w-0">
              <p className="text-sm font-medium">اعلان‌های ایمیل</p>
              <p className="text-xs text-muted-foreground">پیشنهادها و تخفیف‌ها</p>
            </div>
            <Checkbox
              checked={settings.emailNotifications}
              onCheckedChange={(c) => {
                updateSettings({ emailNotifications: c === true });
                showToast("تنظیمات ذخیره شد", "info");
              }}
            />
          </label>
          <Button variant="outline" className="w-full" onClick={() => setPasswordOpen(true)}>
            تغییر رمز عبور
          </Button>
        </div>
      </div>
      <PasswordChangeDialog open={passwordOpen} onOpenChange={setPasswordOpen} />
    </AccountLayout>
  );
}
