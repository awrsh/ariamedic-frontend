"use client";

import { useState } from "react";
import { AccountLayout } from "@/components/account/AccountLayout";
import { ProfileEditDialog } from "@/components/account/AccountDialogs";
import { useUser } from "@/context/UserContext";
import { Button } from "@/components/ui/Button";
import { Pencil } from "lucide-react";

export default function AccountPage() {
  const { profile } = useUser();
  const [editOpen, setEditOpen] = useState(false);

  return (
    <AccountLayout>
      <div className="rounded-2xl border border-border/50 bg-card p-4 sm:p-5 md:p-6">
        <div className="mb-5 flex items-center justify-between sm:mb-6">
          <h2 className="text-base font-bold sm:text-lg">اطلاعات حساب</h2>
          <Button size="sm" variant="outline" onClick={() => setEditOpen(true)}>
            <Pencil className="size-4" />
            <span className="hidden sm:inline">ویرایش</span>
          </Button>
        </div>
        <div className="space-y-4">
          <div className="rounded-xl bg-muted/30 p-3 sm:p-4">
            <label className="mb-1 block text-xs text-muted-foreground sm:text-sm">نام و نام خانوادگی</label>
            <p className="font-medium">{profile.name}</p>
          </div>
          <div className="rounded-xl bg-muted/30 p-3 sm:p-4">
            <label className="mb-1 block text-xs text-muted-foreground sm:text-sm">ایمیل</label>
            <p className="font-medium break-all" dir="ltr">{profile.email}</p>
          </div>
          <div className="rounded-xl bg-muted/30 p-3 sm:p-4">
            <label className="mb-1 block text-xs text-muted-foreground sm:text-sm">شماره تماس</label>
            <p className="font-medium">{profile.phone}</p>
          </div>
        </div>
        <Button className="mt-5 w-full sm:hidden" variant="outline" onClick={() => setEditOpen(true)}>
          ویرایش اطلاعات
        </Button>
      </div>
      <ProfileEditDialog open={editOpen} onOpenChange={setEditOpen} />
    </AccountLayout>
  );
}
