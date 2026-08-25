"use client";

import { useState } from "react";
import { AccountLayout } from "@/components/account/AccountLayout";
import { AddressFormDialog, DeleteConfirmDialog } from "@/components/account/AccountDialogs";
import { useUser } from "@/context/UserContext";
import { useToast } from "@/context/ToastContext";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Plus, Pencil, Trash2, Star } from "lucide-react";
import type { UserAddress } from "@/types";

export default function AddressesPage() {
  const { addresses, deleteAddress, setDefaultAddress } = useUser();
  const { showToast } = useToast();
  const [formOpen, setFormOpen] = useState(false);
  const [editAddress, setEditAddress] = useState<UserAddress | null>(null);
  const [deleteId, setDeleteId] = useState<string | null>(null);

  const openAdd = () => {
    setEditAddress(null);
    setFormOpen(true);
  };

  const openEdit = (address: UserAddress) => {
    setEditAddress(address);
    setFormOpen(true);
  };

  return (
    <AccountLayout title="آدرس‌ها">
      <div className="rounded-2xl border border-border/50 bg-card p-4 sm:p-5 md:p-6">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <h2 className="hidden text-lg font-bold lg:block">آدرس‌ها</h2>
          <Button size="sm" onClick={openAdd}>
            <Plus className="size-4" />
            آدرس جدید
          </Button>
        </div>
        <div className="space-y-3">
          {addresses.map((address) => (
            <div key={address.id} className="rounded-xl border border-border/50 p-3.5 sm:p-4">
              <div className="mb-2 flex flex-wrap items-center gap-2">
                <span className="font-medium">{address.title}</span>
                {address.isDefault && <Badge variant="success">پیش‌فرض</Badge>}
              </div>
              <p className="text-sm text-muted-foreground">{address.fullName} — {address.phone}</p>
              <p className="mt-1 text-sm">{address.province}، {address.city}</p>
              <p className="mt-1 text-sm text-muted-foreground">{address.address}</p>
              <p className="mt-1 text-xs text-muted-foreground">کد پستی: {address.postalCode}</p>
              <div className="mt-3 flex flex-wrap gap-2">
                {!address.isDefault && (
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => {
                      setDefaultAddress(address.id);
                      showToast("آدرس پیش‌فرض تنظیم شد");
                    }}
                  >
                    <Star className="size-3.5" />
                    پیش‌فرض
                  </Button>
                )}
                <Button size="sm" variant="outline" onClick={() => openEdit(address)}>
                  <Pencil className="size-3.5" />
                  ویرایش
                </Button>
                <Button
                  size="sm"
                  variant="ghost"
                  className="text-destructive"
                  onClick={() => setDeleteId(address.id)}
                >
                  <Trash2 className="size-3.5" />
                  حذف
                </Button>
              </div>
            </div>
          ))}
        </div>
      </div>

      <AddressFormDialog open={formOpen} onOpenChange={setFormOpen} editAddress={editAddress} />
      <DeleteConfirmDialog
        open={!!deleteId}
        onOpenChange={(open) => !open && setDeleteId(null)}
        title="حذف آدرس"
        description="آیا از حذف این آدرس مطمئن هستید؟"
        onConfirm={() => {
          if (deleteId) {
            deleteAddress(deleteId);
            showToast("آدرس حذف شد", "info");
          }
        }}
      />
    </AccountLayout>
  );
}
