"use client";

import { useRef, useState } from "react";
import { ArrowUpLeft } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/context/ToastContext";
import { api, ApiError } from "@/lib/api";

export function ContactForm() {
  const { showToast } = useToast();
  const [sending, setSending] = useState(false);
  const formRef = useRef<HTMLFormElement>(null);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    const data = new FormData(form);
    setSending(true);
    try {
      await api("/contact", {
        method: "POST",
        auth: false,
        body: {
          name: String(data.get("name") ?? ""),
          phone: String(data.get("phone") ?? ""),
          email: String(data.get("email") ?? "") || undefined,
          message: String(data.get("message") ?? ""),
        },
      });
      formRef.current?.reset();
      showToast("پیام شما ثبت شد. به‌زودی پاسخ می‌دهیم.");
    } catch (err) {
      showToast(
        err instanceof ApiError ? err.message : "ارسال پیام ناموفق بود",
        "error"
      );
    } finally {
      setSending(false);
    }
  };

  return (
    <form ref={formRef} onSubmit={(e) => void handleSubmit(e)} className="space-y-6">
      <div className="grid gap-6 sm:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor="contact-name" className="text-[11px] tracking-[0.18em] text-muted-foreground">
            نام و نام خانوادگی
          </Label>
          <Input id="contact-name" name="name" required size="xl" placeholder="نام شما" className="rounded-none border-x-0 border-t-0 border-b bg-transparent px-0 shadow-none ring-offset-0 focus-visible:ring-0" />
        </div>
        <div className="space-y-2">
          <Label htmlFor="contact-phone" className="text-[11px] tracking-[0.18em] text-muted-foreground">
            شماره تماس
          </Label>
          <Input id="contact-phone" name="phone" type="tel" required size="xl" placeholder="۰۹۱۲..." className="rounded-none border-x-0 border-t-0 border-b bg-transparent px-0 shadow-none ring-offset-0 focus-visible:ring-0" />
        </div>
      </div>
      <div className="space-y-2">
        <Label htmlFor="contact-email" className="text-[11px] tracking-[0.18em] text-muted-foreground">
          ایمیل
        </Label>
        <Input
          id="contact-email"
          name="email"
          type="email"
          dir="ltr"
          size="xl"
          className="rounded-none border-x-0 border-t-0 border-b bg-transparent px-0 text-left shadow-none ring-offset-0 focus-visible:ring-0"
          placeholder="email@example.com"
        />
      </div>
      <div className="space-y-2">
        <Label htmlFor="contact-message" className="text-[11px] tracking-[0.18em] text-muted-foreground">
          پیام
        </Label>
        <textarea
          id="contact-message"
          name="message"
          required
          rows={5}
          placeholder="موضوع پیام خود را بنویسید..."
          className="w-full resize-none border-0 border-b border-border bg-transparent py-3 text-sm outline-none placeholder:text-muted-foreground focus:border-primary"
        />
      </div>
      <Button type="submit" loading={sending} size="xl" className="rounded-full px-8" rightIcon={<ArrowUpLeft />}>
        ارسال پیام
      </Button>
    </form>
  );
}
