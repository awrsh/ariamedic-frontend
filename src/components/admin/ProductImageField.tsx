"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import { ImagePlus, Link2, Trash2, Upload } from "lucide-react";
import { getToken } from "@/lib/api";
import { cn } from "@/lib/utils";
import { AdminButton, AdminInput } from "@/components/admin/AdminUi";

const API_BASE =
  process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:3001/api";
const API_ORIGIN = API_BASE.replace(/\/api\/?$/, "");

function resolveImageUrl(url: string) {
  if (!url) return url;
  if (url.startsWith("http://") || url.startsWith("https://") || url.startsWith("data:")) {
    return url;
  }
  if (url.startsWith("/uploads/")) return `${API_ORIGIN}${url}`;
  return url;
}

export function ProductImageField({
  images,
  onChange,
}: {
  images: string[];
  onChange: (images: string[]) => void;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [url, setUrl] = useState("");
  const [dragging, setDragging] = useState(false);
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
      if (data?.url) onChange([...images, data.url]);
    } catch (err) {
      setError(err instanceof Error ? err.message : "خطا در آپلود");
    } finally {
      setUploading(false);
    }
  };

  const onFiles = (files: FileList | null) => {
    if (!files?.length) return;
    void uploadFile(files[0]);
  };

  const addUrl = () => {
    const trimmed = url.trim();
    if (!trimmed) return;
    onChange([...images, trimmed]);
    setUrl("");
  };

  return (
    <div className="space-y-3">
      <p className="text-sm font-medium">تصاویر محصول</p>

      <div
        onDragOver={(e) => {
          e.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragging(false);
          onFiles(e.dataTransfer.files);
        }}
        className={cn(
          "flex flex-col items-center justify-center gap-2 rounded-xl border border-dashed px-4 py-8 text-center transition-colors",
          dragging ? "border-primary bg-primary/5" : "border-border bg-muted/30"
        )}
      >
        <Upload className="size-6 text-muted-foreground" />
        <p className="text-sm text-muted-foreground">
          فایل را اینجا رها کنید یا انتخاب کنید
        </p>
        <AdminButton
          type="button"
          variant="outline"
          disabled={uploading}
          onClick={() => inputRef.current?.click()}
        >
          <ImagePlus className="size-4" />
          {uploading ? "در حال آپلود..." : "انتخاب فایل"}
        </AdminButton>
        <input
          ref={inputRef}
          type="file"
          accept="image/*"
          className="hidden"
          onChange={(e) => onFiles(e.target.files)}
        />
      </div>

      <div className="flex flex-col gap-2 sm:flex-row sm:items-end">
        <div className="relative flex-1">
          <Link2 className="pointer-events-none absolute top-[2.55rem] right-3 z-10 size-4 text-muted-foreground" />
          <AdminInput
            label="لینک تصویر"
            dir="ltr"
            className="pr-10 text-left"
            placeholder="https://... یا /uploads/..."
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault();
                addUrl();
              }
            }}
          />
        </div>
        <AdminButton type="button" variant="outline" onClick={addUrl}>
          افزودن لینک
        </AdminButton>
      </div>

      {error && <p className="text-sm text-destructive">{error}</p>}

      {images.length > 0 && (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4">
          {images.map((src, index) => (
            <div
              key={`${src}-${index}`}
              className="group relative overflow-hidden rounded-xl border border-border bg-white"
            >
              <div className="relative aspect-square">
                <Image
                  src={resolveImageUrl(src)}
                  alt={`تصویر ${index + 1}`}
                  fill
                  className="object-cover"
                  unoptimized
                />
              </div>
              <p className="truncate px-2 py-1 text-[10px] text-muted-foreground" dir="ltr">
                {src}
              </p>
              <button
                type="button"
                className="absolute top-2 left-2 rounded-lg bg-white/90 p-1.5 text-destructive opacity-0 shadow transition group-hover:opacity-100"
                onClick={() => onChange(images.filter((_, i) => i !== index))}
                aria-label="حذف تصویر"
              >
                <Trash2 className="size-3.5" />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export { resolveImageUrl, API_ORIGIN };
