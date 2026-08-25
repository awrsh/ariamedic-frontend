"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import { Search, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { useDebounce, SEARCH_DEBOUNCE_MS } from "@/lib/hooks";
import { fetchCategories, fetchProducts } from "@/lib/catalog";
import { recentSearches, popularSearches } from "@/data/user";
import { formatPrice } from "@/lib/format";
import type { Category, Product } from "@/types";

interface SearchBarProps {
  compact?: boolean;
  autoFocus?: boolean;
  fullScreen?: boolean;
  onClose?: () => void;
}

export function SearchBar({ compact, autoFocus, fullScreen, onClose }: SearchBarProps) {
  const [query, setQuery] = useState("");
  const [focused, setFocused] = useState(false);
  const [results, setResults] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [fetching, setFetching] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const router = useRouter();
  const debouncedQuery = useDebounce(query, SEARCH_DEBOUNCE_MS);
  const showDropdown = focused && (query.trim() || !fullScreen);
  const isSearching = query.trim() !== debouncedQuery.trim() && query.trim().length > 0;

  useEffect(() => {
    void fetchCategories().then(setCategories).catch(() => setCategories([]));
  }, []);

  useEffect(() => {
    if (autoFocus) inputRef.current?.focus();
  }, [autoFocus]);

  useEffect(() => {
    if (!debouncedQuery.trim()) {
      setResults([]);
      setFetching(false);
      return;
    }
    let cancelled = false;
    setFetching(true);
    void fetchProducts({ q: debouncedQuery.trim(), limit: 8, sort: "popular" })
      .then((res) => {
        if (!cancelled) setResults(res.data);
      })
      .catch(() => {
        if (!cancelled) setResults([]);
      })
      .finally(() => {
        if (!cancelled) setFetching(false);
      });
    return () => {
      cancelled = true;
    };
  }, [debouncedQuery]);

  const pending = Boolean(query.trim()) && (isSearching || fetching);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (query.trim()) {
      router.push(`/search?q=${encodeURIComponent(query.trim())}`);
      setFocused(false);
      onClose?.();
    }
  };

  const handleSelect = (term: string) => {
    setQuery(term);
    router.push(`/search?q=${encodeURIComponent(term)}`);
    setFocused(false);
    onClose?.();
  };

  return (
    <div className={cn("relative", fullScreen && "h-full")}>
      <form onSubmit={handleSubmit} className={cn(fullScreen && "sticky top-0 z-10 bg-background p-4")}>
        <div className="relative">
          <Search className="absolute top-1/2 right-3 size-4 -translate-y-1/2 text-muted-foreground" />
          <input
            ref={inputRef}
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onFocus={() => setFocused(true)}
            onBlur={() => setTimeout(() => setFocused(false), 200)}
            placeholder="جستجوی محصول، برند یا دسته‌بندی..."
            className={cn(
              "w-full rounded-xl border border-border bg-muted/50 pr-10 pl-4 text-sm outline-none transition-all focus:border-primary focus:bg-background focus:ring-2 focus:ring-primary/20 focus-visible:outline-none",
              compact ? "h-9" : "h-11"
            )}
            aria-label="جستجو"
          />
          {fullScreen && onClose && (
            <button
              type="button"
              onClick={onClose}
              className="absolute top-1/2 left-3 -translate-y-1/2 rounded-lg p-1 hover:bg-muted"
              aria-label="بستن جستجو"
            >
              <X className="size-4" />
            </button>
          )}
        </div>
      </form>

      {showDropdown && (
        <div
          className={cn(
            "absolute top-full right-0 left-0 z-50 mt-2 overflow-hidden rounded-2xl border border-border bg-background shadow-xl",
            fullScreen && "relative mt-0 flex-1 overflow-y-auto rounded-none border-0 shadow-none"
          )}
        >
          {!query.trim() ? (
            <div className="space-y-4 p-4">
              <div>
                <p className="mb-2 text-xs font-medium text-muted-foreground">جستجوهای اخیر</p>
                <div className="flex flex-wrap gap-2">
                  {recentSearches.map((term) => (
                    <button
                      key={term}
                      type="button"
                      onClick={() => handleSelect(term)}
                      className="rounded-lg bg-muted px-3 py-1.5 text-xs hover:bg-muted/80"
                    >
                      {term}
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <p className="mb-2 text-xs font-medium text-muted-foreground">محبوب‌ترین جستجوها</p>
                <div className="flex flex-wrap gap-2">
                  {popularSearches.map((term) => (
                    <button
                      key={term}
                      type="button"
                      onClick={() => handleSelect(term)}
                      className="rounded-lg bg-primary/5 px-3 py-1.5 text-xs text-primary hover:bg-primary/10"
                    >
                      {term}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          ) : (
            <div className="max-h-96 overflow-y-auto p-2">
              {pending ? (
                <p className="p-4 text-center text-sm text-muted-foreground">در حال جستجو...</p>
              ) : results.length > 0 ? (
                results.slice(0, 6).map((product) => (
                  <Link
                    key={product.id}
                    href={`/product/${product.slug}`}
                    onClick={() => {
                      setFocused(false);
                      onClose?.();
                    }}
                    className="flex items-center gap-3 rounded-xl p-2 hover:bg-muted"
                  >
                    <div className="relative size-12 shrink-0 overflow-hidden rounded-lg">
                      <Image src={product.images[0]} alt={product.name} fill className="object-cover" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-medium">{product.name}</p>
                      <p className="text-xs text-muted-foreground">{product.brand}</p>
                    </div>
                    <span className="text-xs font-medium text-primary">
                      {formatPrice(product.discountPrice ?? product.price)}
                    </span>
                  </Link>
                ))
              ) : (
                <p className="p-4 text-center text-sm text-muted-foreground">نتیجه‌ای یافت نشد</p>
              )}
              {!pending && results.length > 0 && (
                <button
                  type="button"
                  onClick={handleSubmit}
                  className="w-full rounded-xl p-3 text-center text-sm font-medium text-primary hover:bg-muted"
                >
                  مشاهده همه نتایج
                </button>
              )}
              <div className="border-t border-border p-2">
                <p className="mb-1 px-2 text-xs text-muted-foreground">دسته‌بندی‌ها</p>
                {categories
                  .filter((c) => c.name.includes(query.trim()))
                  .slice(0, 3)
                  .map((cat) => (
                    <Link
                      key={cat.id}
                      href={`/shop?category=${cat.slug}`}
                      onClick={() => {
                        setFocused(false);
                        onClose?.();
                      }}
                      className="block rounded-lg px-2 py-1.5 text-sm hover:bg-muted"
                    >
                      {cat.name}
                    </Link>
                  ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
