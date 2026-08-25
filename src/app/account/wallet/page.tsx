"use client";

import { useState } from "react";
import { AccountLayout } from "@/components/account/AccountLayout";
import { WalletTopUpDialog } from "@/components/account/AccountDialogs";
import { useUser } from "@/context/UserContext";
import { formatPrice, formatDate } from "@/lib/format";
import { Button } from "@/components/ui/Button";
import { Plus, ArrowDownLeft, ArrowUpRight } from "lucide-react";

export default function WalletPage() {
  const { walletBalance, transactions } = useUser();
  const [topUpOpen, setTopUpOpen] = useState(false);

  return (
    <AccountLayout title="کیف پول">
      <div className="rounded-2xl border border-border/50 bg-card p-4 sm:p-5 md:p-6">
        <h2 className="mb-5 hidden text-lg font-bold lg:block">کیف پول</h2>
        <div className="rounded-2xl bg-gradient-to-bl from-primary to-primary/80 p-5 text-white sm:p-6">
          <p className="text-sm opacity-80">موجودی کیف پول</p>
          <p className="mt-2 text-2xl font-bold sm:text-3xl">{formatPrice(walletBalance)}</p>
        </div>
        <Button className="mt-4 w-full sm:w-auto" onClick={() => setTopUpOpen(true)}>
          <Plus className="size-4" />
          افزایش اعتبار
        </Button>

        <div className="mt-6">
          <h3 className="mb-3 text-sm font-semibold">تراکنش‌های اخیر</h3>
          <div className="space-y-2">
            {transactions.map((tx) => (
              <div
                key={tx.id}
                className="flex items-center justify-between gap-3 rounded-xl border border-border/50 p-3"
              >
                <div className="flex min-w-0 items-center gap-3">
                  <div className={`flex size-9 shrink-0 items-center justify-center rounded-full ${tx.type === "deposit" ? "bg-emerald-100 text-emerald-600" : "bg-red-100 text-red-600"}`}>
                    {tx.type === "deposit" ? (
                      <ArrowDownLeft className="size-4" />
                    ) : (
                      <ArrowUpRight className="size-4" />
                    )}
                  </div>
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium">{tx.description}</p>
                    <p className="text-xs text-muted-foreground">{formatDate(tx.date)}</p>
                  </div>
                </div>
                <span className={`shrink-0 text-sm font-bold ${tx.type === "deposit" ? "text-emerald-600" : "text-red-600"}`}>
                  {tx.type === "deposit" ? "+" : "-"}{formatPrice(tx.amount)}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
      <WalletTopUpDialog open={topUpOpen} onOpenChange={setTopUpOpen} />
    </AccountLayout>
  );
}
