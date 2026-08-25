const PERSIAN_DIGITS = ["۰", "۱", "۲", "۳", "۴", "۵", "۶", "۷", "۸", "۹"];
const LATIN_DIGITS = ["0", "1", "2", "3", "4", "5", "6", "7", "8", "9"];

export function toPersianDigits(value: number | string): string {
  return String(value).replace(/\d/g, (digit) => PERSIAN_DIGITS[Number(digit)]);
}

export function toLatinDigits(value: string): string {
  return value
    .replace(/[۰-۹]/g, (digit) =>
      String(PERSIAN_DIGITS.indexOf(digit))
    )
    .replace(/[٠-٩]/g, (digit) =>
      String("٠١٢٣٤٥٦٧٨٩".indexOf(digit))
    );
}

/** Parse localized number string (Persian/Arabic/Latin digits, separators) to number. */
export function parseFaNumber(value: string): number {
  const normalized = toLatinDigits(value)
    .replace(/[٬,،\s]/g, "")
    .replace(/[^\d.-]/g, "");
  if (!normalized || normalized === "-" || normalized === ".") return NaN;
  return Number(normalized);
}

export function formatPrice(price: number): string {
  const formatted = new Intl.NumberFormat("fa-IR").format(price);
  return `${formatted} تومان`;
}

export function formatNumber(value: number): string {
  if (!Number.isFinite(value)) return toPersianDigits("0");
  return new Intl.NumberFormat("fa-IR").format(value);
}

/** Format integer/string for admin fields: Persian digits + thousand separators. */
export function formatAdminNumber(value: number | string | null | undefined): string {
  if (value === null || value === undefined || value === "") return "";
  const num =
    typeof value === "number" ? value : parseFaNumber(String(value));
  if (!Number.isFinite(num)) return toPersianDigits(String(value).replace(/[^\d.-]/g, ""));
  return formatNumber(num);
}

export function formatDate(date: string): string {
  return new Intl.DateTimeFormat("fa-IR", {
    year: "numeric",
    month: "long",
    day: "numeric",
  }).format(new Date(date));
}

export function getDiscountPercent(price: number, discountPrice?: number): number {
  if (!discountPrice || discountPrice >= price) return 0;
  return Math.round(((price - discountPrice) / price) * 100);
}

void LATIN_DIGITS;
