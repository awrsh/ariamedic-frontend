"use client";

import { use, useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { api } from "@/lib/api";
import { apiErrorMessage } from "@/context/UserContext";
import {
  AdminBadge,
  AdminButton,
  AdminPageHeader,
  AdminPanel,
  AdminSelect,
  AdminTextarea,
} from "@/components/admin/AdminUi";

type TicketDetail = {
  id: string;
  subject: string;
  status: "OPEN" | "IN_PROGRESS" | "CLOSED";
  priority: "LOW" | "MEDIUM" | "HIGH";
  user: { id: string; name: string; phone: string };
  messages: Array<{
    id: string;
    body: string;
    isStaff: boolean;
    createdAt: string;
    author: { id: string; name: string; phone: string };
  }>;
  createdAt: string;
  updatedAt: string;
};

export default function AdminTicketDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const [ticket, setTicket] = useState<TicketDetail | null>(null);
  const [reply, setReply] = useState("");
  const [error, setError] = useState("");

  const load = useCallback(() => {
    void api<TicketDetail>(`/admin/tickets/${id}`)
      .then(setTicket)
      .catch((err) => setError(apiErrorMessage(err)));
  }, [id]);

  useEffect(() => {
    load();
  }, [load]);

  const sendReply = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!reply.trim()) return;
    setError("");
    try {
      const updated = await api<TicketDetail>(`/admin/tickets/${id}/reply`, {
        method: "POST",
        body: { message: reply },
      });
      setTicket(updated);
      setReply("");
    } catch (err) {
      setError(apiErrorMessage(err));
    }
  };

  const updateStatus = async (status: TicketDetail["status"]) => {
    setError("");
    try {
      const updated = await api<TicketDetail>(`/admin/tickets/${id}`, {
        method: "PATCH",
        body: { status },
      });
      setTicket(updated);
    } catch (err) {
      setError(apiErrorMessage(err));
    }
  };

  if (!ticket) {
    return <p className="text-sm text-muted-foreground">{error || "در حال بارگذاری..."}</p>;
  }

  return (
    <div className="mx-auto max-w-3xl">
      <AdminPageHeader
        title={ticket.subject}
        description={`${ticket.user.name || "کاربر"} · ${ticket.user.phone}`}
        actions={
          <Link
            href="/admin/tickets"
            className="inline-flex h-9 items-center gap-2 rounded-lg border border-border bg-white px-3.5 text-sm hover:bg-muted"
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

      <AdminPanel className="mb-4">
        <div className="flex flex-wrap items-center gap-3">
          <AdminBadge
            tone={
              ticket.status === "CLOSED"
                ? "success"
                : ticket.status === "OPEN"
                  ? "warning"
                  : "default"
            }
          >
            {ticket.status}
          </AdminBadge>
          <AdminSelect
            className="w-44"
            label="وضعیت"
            value={ticket.status}
            onValueChange={(status) =>
              void updateStatus(status as TicketDetail["status"])
            }
            options={[
              { value: "OPEN", label: "باز" },
              { value: "IN_PROGRESS", label: "در حال بررسی" },
              { value: "CLOSED", label: "بسته" },
            ]}
          />
        </div>
      </AdminPanel>

      <AdminPanel className="mb-4 space-y-3">
        {ticket.messages.map((message) => (
          <div
            key={message.id}
            className={`rounded-xl border px-4 py-3 ${
              message.isStaff
                ? "border-primary/20 bg-primary/5"
                : "border-border bg-muted/30"
            }`}
          >
            <div className="mb-2 flex items-center justify-between gap-2 text-xs text-muted-foreground">
              <span>
                {message.author.name || message.author.phone}
                {message.isStaff ? " · پشتیبانی" : ""}
              </span>
              <span>{new Date(message.createdAt).toLocaleString("fa-IR")}</span>
            </div>
            <p className="whitespace-pre-wrap text-sm leading-7">{message.body}</p>
          </div>
        ))}
      </AdminPanel>

      <AdminPanel>
        <form onSubmit={sendReply} className="space-y-3">
          <AdminTextarea
            label="پاسخ پشتیبانی"
            placeholder="متن پاسخ را بنویسید..."
            value={reply}
            onChange={(e) => setReply(e.target.value)}
            required
            rows={5}
          />
          <AdminButton type="submit">ارسال پاسخ</AdminButton>
        </form>
      </AdminPanel>
    </div>
  );
}
