"use client";

import Link from "next/link";
import { cn } from "@/lib/utils";
import { formatAdminNumber, parseFaNumber } from "@/lib/format";
import { SearchableSelect } from "@/components/ui/select";

export function AdminPageHeader({
  title,
  description,
  actions,
}: {
  title: string;
  description?: string;
  actions?: React.ReactNode;
}) {
  return (
    <div className="mb-5 flex flex-col gap-3 sm:mb-6 sm:flex-row sm:items-center sm:justify-between">
      <div>
        <h1 className="text-lg font-semibold tracking-tight md:text-xl">{title}</h1>
        {description && (
          <p className="mt-1 text-sm text-muted-foreground">{description}</p>
        )}
      </div>
      {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
    </div>
  );
}

export function AdminStatCard({
  label,
  value,
  href,
  hint,
  tone = "default",
}: {
  label: string;
  value: string | number;
  href?: string;
  hint?: string;
  tone?: "default" | "warning" | "danger" | "success";
}) {
  const tones = {
    default: "border-border",
    warning: "border-amber-200",
    danger: "border-red-200",
    success: "border-emerald-200",
  } as const;

  const display =
    typeof value === "number" ? formatAdminNumber(value) : value;

  const content = (
    <div
      className={cn(
        "rounded-xl border bg-white p-4 transition-colors hover:border-primary/30",
        tones[tone]
      )}
    >
      <p className="text-sm text-muted-foreground">{label}</p>
      <p className="mt-1.5 text-2xl font-semibold tabular-nums">{display}</p>
      {hint && <p className="mt-1 text-xs text-muted-foreground">{hint}</p>}
    </div>
  );

  if (href) {
    return (
      <Link href={href} className="block">
        {content}
      </Link>
    );
  }
  return content;
}

export function AdminPanel({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "rounded-xl border border-border bg-white p-4 md:p-5",
        className
      )}
    >
      {children}
    </div>
  );
}

export function AdminField({
  label,
  hint,
  required,
  children,
  className,
}: {
  label: string;
  hint?: string;
  required?: boolean;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("block space-y-1.5", className)}>
      <p className="text-sm font-medium text-foreground">
        {label}
        {required ? <span className="mr-0.5 text-destructive">*</span> : null}
      </p>
      {children}
      {hint ? <p className="text-xs text-muted-foreground">{hint}</p> : null}
    </div>
  );
}

type AdminInputProps = Omit<
  React.InputHTMLAttributes<HTMLInputElement>,
  "onChange" | "value" | "type"
> & {
  label: string;
  hint?: string;
  /** When true, render input only (for table cells). Label used as aria-label. */
  hideLabel?: boolean;
  value?: string | number;
  /** Format as Persian digits with thousand separators; stores latin digits in onChange. */
  numeric?: boolean;
  type?: React.HTMLInputTypeAttribute;
  onChange?: (event: React.ChangeEvent<HTMLInputElement>) => void;
  onValueChange?: (value: string) => void;
};

export function AdminInput({
  label,
  hint,
  required,
  hideLabel,
  className,
  numeric,
  value,
  onChange,
  onValueChange,
  type = "text",
  ...props
}: AdminInputProps) {
  const isNumeric = numeric || type === "number";
  const displayValue = isNumeric
    ? formatAdminNumber(value ?? "")
    : value === undefined || value === null
      ? ""
      : String(value);

  const handleChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    if (!isNumeric) {
      onValueChange?.(event.target.value);
      onChange?.(event);
      return;
    }

    const raw = event.target.value;
    if (!raw.trim()) {
      onValueChange?.("");
      onChange?.({
        ...event,
        target: { ...event.target, value: "" },
        currentTarget: { ...event.currentTarget, value: "" },
      });
      return;
    }

    const parsed = parseFaNumber(raw);
    if (!Number.isFinite(parsed)) return;
    const next = String(Math.trunc(parsed));
    onValueChange?.(next);
    onChange?.({
      ...event,
      target: { ...event.target, value: next },
      currentTarget: { ...event.currentTarget, value: next },
    });
  };

  const input = (
    <input
      {...props}
      aria-label={hideLabel ? label : props["aria-label"]}
      type={isNumeric ? "text" : type}
      inputMode={isNumeric ? "numeric" : props.inputMode}
      dir={isNumeric ? "ltr" : props.dir}
      value={displayValue}
      onChange={handleChange}
      required={required}
      className={cn(
        "h-10 w-full rounded-lg border border-border bg-white px-3 text-sm outline-none ring-primary/20 placeholder:text-muted-foreground focus:ring-2",
        isNumeric && "text-left tabular-nums",
        className
      )}
    />
  );

  if (hideLabel) return input;

  return (
    <AdminField label={label} hint={hint} required={required}>
      {input}
    </AdminField>
  );
}

export type AdminSelectOption = {
  value: string;
  label: string;
};

type AdminSelectProps = {
  label: string;
  hint?: string;
  /** When true, render select only (for table cells). */
  hideLabel?: boolean;
  value: string;
  onValueChange: (value: string) => void;
  options: AdminSelectOption[];
  placeholder?: string;
  required?: boolean;
  className?: string;
  disabled?: boolean;
};

export function AdminSelect({
  label,
  hint,
  hideLabel,
  value,
  onValueChange,
  options,
  placeholder = "انتخاب کنید",
  required,
  className,
  disabled,
}: AdminSelectProps) {
  const select = (
    <SearchableSelect
      value={value}
      onValueChange={onValueChange}
      options={options}
      placeholder={placeholder}
      disabled={disabled}
      className={cn("h-10 rounded-lg bg-white shadow-none", hideLabel && className)}
    />
  );

  if (hideLabel) return <div className={className}>{select}</div>;

  return (
    <AdminField label={label} hint={hint} required={required} className={className}>
      {select}
    </AdminField>
  );
}

export function AdminButton({
  children,
  variant = "primary",
  className,
  ...props
}: React.ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: "primary" | "ghost" | "danger" | "outline";
}) {
  const variants = {
    primary: "bg-primary text-primary-foreground hover:bg-primary/90",
    ghost: "bg-transparent text-muted-foreground hover:bg-muted hover:text-foreground",
    danger: "bg-red-50 text-destructive hover:bg-red-100",
    outline: "border border-border bg-white text-foreground hover:bg-muted",
  } as const;

  return (
    <button
      {...props}
      className={cn(
        "inline-flex h-9 items-center justify-center gap-2 rounded-lg px-3.5 text-sm font-medium transition disabled:opacity-50",
        variants[variant],
        className
      )}
    >
      {children}
    </button>
  );
}

export function AdminBadge({
  children,
  tone = "default",
}: {
  children: React.ReactNode;
  tone?: "default" | "success" | "warning" | "danger";
}) {
  const tones = {
    default: "bg-muted text-muted-foreground",
    success: "bg-emerald-50 text-emerald-700",
    warning: "bg-amber-50 text-amber-700",
    danger: "bg-red-50 text-red-700",
  } as const;
  return (
    <span
      className={cn(
        "inline-flex rounded-md px-2 py-0.5 text-xs font-medium",
        tones[tone]
      )}
    >
      {children}
    </span>
  );
}

/** Display-only Persian number with separators. */
export function AdminNumber({ value }: { value: number | string }) {
  return <span className="tabular-nums">{formatAdminNumber(value)}</span>;
}

type AdminTextareaProps = {
  label: string;
  hint?: string;
  value: string;
  onChange: (event: React.ChangeEvent<HTMLTextAreaElement>) => void;
  required?: boolean;
  className?: string;
  placeholder?: string;
  rows?: number;
  dir?: React.HTMLAttributes<HTMLTextAreaElement>["dir"];
};

export function AdminTextarea({
  label,
  hint,
  value,
  onChange,
  required,
  className,
  placeholder,
  rows = 4,
  dir,
}: AdminTextareaProps) {
  return (
    <AdminField label={label} hint={hint} required={required}>
      <textarea
        value={value}
        onChange={onChange}
        required={required}
        placeholder={placeholder}
        rows={rows}
        dir={dir}
        className={cn(
          "min-h-24 w-full rounded-lg border border-border bg-white px-3 py-2 text-sm outline-none ring-primary/20 placeholder:text-muted-foreground focus:ring-2",
          className
        )}
      />
    </AdminField>
  );
}
