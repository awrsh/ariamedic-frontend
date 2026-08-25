"use client";

import { AccountLayout } from "@/components/account/AccountLayout";
import { useUser } from "@/context/UserContext";
import { EmptyState } from "@/components/ui/EmptyState";
import { Button } from "@/components/ui/Button";
import { Bell } from "lucide-react";
import { cn } from "@/lib/utils";

export default function NotificationsPage() {
  const { notifications, markNotificationRead, markAllNotificationsRead } = useUser();
  const unreadCount = notifications.filter((n) => !n.read).length;

  return (
    <AccountLayout title="اعلان‌ها">
      <div className="rounded-2xl border border-border/50 bg-card p-4 sm:p-5 md:p-6">
        <div className="mb-5 flex items-center justify-between">
          <h2 className="hidden text-lg font-bold lg:block">اعلان‌ها</h2>
          {unreadCount > 0 && (
            <Button size="sm" variant="outline" onClick={markAllNotificationsRead}>
              خواندن همه
            </Button>
          )}
        </div>
        {notifications.length > 0 ? (
          <div className="space-y-2 sm:space-y-3">
            {notifications.map((notif) => (
              <button
                key={notif.id}
                type="button"
                onClick={() => markNotificationRead(notif.id)}
                className={cn(
                  "w-full rounded-xl border p-3.5 text-right transition-colors sm:p-4",
                  notif.read
                    ? "border-border/50 bg-transparent"
                    : "border-primary/20 bg-primary/5"
                )}
              >
                <div className="flex items-start justify-between gap-2">
                  <p className={cn("text-sm font-medium sm:text-base", !notif.read && "text-primary")}>
                    {notif.title}
                  </p>
                  <span className="shrink-0 text-[10px] text-muted-foreground sm:text-xs">{notif.date}</span>
                </div>
                <p className="mt-1 text-xs text-muted-foreground sm:text-sm">{notif.message}</p>
              </button>
            ))}
          </div>
        ) : (
          <EmptyState
            icon={<Bell className="size-10" />}
            title="اعلانی وجود ندارد"
            description="اعلان‌های جدید اینجا نمایش داده می‌شوند."
          />
        )}
      </div>
    </AccountLayout>
  );
}
