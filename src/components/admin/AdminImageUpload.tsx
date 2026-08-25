"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import { ImagePlus, Trash2, Upload } from "lucide-react";
import { getToken } from "@/lib/api";
import { resolveMediaUrl } from "@/lib/catalog";
import { cn } from "@/lib/utils";
import { AdminButton, AdminField, AdminInput } from "@/components/admin/AdminUi";

const API_BASE =
  process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:3001/api";

export function AdminImageUpload({
  label,
  value,
  onChange,
  hint,
}: {
  label: string;
  value: string;
  onChange: (url: string) => void;
  hint?: string;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");

  const uploadFile = async (file: File) => {
    setError("");
    setUploading(true);
    try {
      const body = new FormData();
      body.append("file", file);
      const token = getToken();
      const response = await fetch(`${API_BASE}/admin/uploads`, {
        method: "POST",
        headers: token ? { Authorization: `Bearer ${token}` } : undefined,
        body,
      });
      const data = (await response.json().catch(() => null)) as {
        url?: string;
        message?: string | string[];
      } | null;
      if (!response.ok) {
        const msg = Array.isArray(data?.message)
          ? data.message.join("، ")
          : data?.message || "آپلود ناموفق بود";
        throw new Error(String(msg));
      }
      if (data?.url) onChange(data.url);
    } catch (err) {
      setError(err instanceof Error ? err.message : "خطا در آپلود");
    } finally {
      setUploading(false);
    }
  };

  return (
    <AdminField label={label} hint={hint}>
      <div className="space-y-3">
        {value ? (
          <div className="relative h-28 overflow-hidden rounded-xl border border-border bg-muted">
            <Image
              src={resolveMediaUrl(value)}
              alt=""
              fill
              className="object-cover"
              sizes="400px"
            />
            <button
              type="button"
              className="absolute top-2 left-2 rounded-lg bg-white/90 p-1.5 text-destructive shadow"
              onClick={() => onChange("")}
              aria-label="حذف تصویر"
            >
              <Trash2 className="size-4" />
            </button>
          </div>
        ) : null}
        <div className="flex flex-wrap gap-2">
          <AdminButton
            type="button"
            variant="outline"
            disabled={uploading}
            onClick={() => inputRef.current?.click()}
          >
            <Upload className="size-4" />
            {uploading ? "در حال آپلود..." : "آپلود تصویر"}
          </AdminButton>
          <input
            ref={inputRef}
            type="file"
            accept="image/*"
            className="hidden"
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) void uploadFile(file);
            }}
          />
        </div>
        <AdminInput
          label="یا لینک تصویر"
          dir="ltr"
          className="text-left"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder="https://... یا /uploads/..."
        />
        {error ? (
          <p className={cn("text-xs text-destructive")}>{error}</p>
        ) : null}
        {!value ? (
          <p className="flex items-center gap-1 text-xs text-muted-foreground">
            <ImagePlus className="size-3.5" />
            تصویر اختیاری است
          </p>
        ) : null}
      </div>
    </AdminField>
  );
}
