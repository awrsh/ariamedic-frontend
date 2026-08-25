"use client";

import { useEffect, useState } from "react";
import { notFound } from "next/navigation";
import Link from "next/link";
import { Heart, ShoppingCart, GitCompare, Share2 } from "lucide-react";
import { ProductGallery } from "@/components/product/ProductGallery";
import { ProductTabs } from "@/components/product/ProductTabs";
import { ProductSlider } from "@/components/product/ProductSlider";
import { Rating } from "@/components/ui/Rating";
import { Price, DiscountBadge } from "@/components/ui/Price";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { QuantitySelector } from "@/components/ui/QuantitySelector";
import { Breadcrumb } from "@/components/ui/Breadcrumb";
import { useCart } from "@/context/CartContext";
import { useFavorites } from "@/context/FavoritesContext";
import { useCompare } from "@/context/CompareContext";
import { useToast } from "@/context/ToastContext";
import { toPersianDigits } from "@/lib/format";
import { fetchProductBySlug, fetchRelatedProducts } from "@/lib/catalog";
import type { Product } from "@/types";

interface ProductPageClientProps {
  slug: string;
}

export function ProductPageClient({ slug }: ProductPageClientProps) {
  const { addItem } = useCart();
  const { isFavorite, toggleFavorite } = useFavorites();
  const { addToCompare, isInCompare, canAddMore } = useCompare();
  const { showToast } = useToast();
  const [quantity, setQuantity] = useState(1);
  const [product, setProduct] = useState<Product | null>(null);
  const [related, setRelated] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [missing, setMissing] = useState(false);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setMissing(false);
    setQuantity(1);

    void fetchProductBySlug(slug)
      .then(async (item) => {
        if (cancelled) return;
        if (!item) {
          setMissing(true);
          setProduct(null);
          return;
        }
        setProduct(item);
        const relatedItems = await fetchRelatedProducts(
          item.categorySlug,
          item.slug
        );
        if (!cancelled) setRelated(relatedItems);
      })
      .catch(() => {
        if (!cancelled) setMissing(true);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [slug]);

  if (loading) {
    return (
      <div className="container mx-auto px-4 py-6 md:py-10">
        <div className="grid animate-pulse gap-8 lg:grid-cols-2 lg:gap-12">
          <div className="aspect-square rounded-2xl bg-muted" />
          <div className="space-y-4">
            <div className="h-4 w-24 rounded bg-muted" />
            <div className="h-8 w-4/5 rounded bg-muted" />
            <div className="h-4 w-full rounded bg-muted" />
            <div className="h-4 w-2/3 rounded bg-muted" />
            <div className="h-10 w-40 rounded bg-muted" />
            <div className="h-12 w-full rounded bg-muted" />
          </div>
        </div>
      </div>
    );
  }

  if (missing || !product) notFound();

  const favorited = isFavorite(product.id);
  const inCompare = isInCompare(product.id);
  const inStock = product.stock > 0;

  const handleAddToCart = () => {
    if (!inStock) return;
    addItem(product, quantity);
    showToast(`${product.name} به سبد خرید اضافه شد`);
  };

  const handleCompare = () => {
    if (inCompare) {
      showToast("این محصول در لیست مقایسه است", "info");
      return;
    }
    const added = addToCompare(product.id);
    if (added) {
      showToast("به لیست مقایسه اضافه شد", "info");
    } else {
      showToast("حداکثر ۲ محصول قابل مقایسه است", "error");
    }
  };

  return (
    <div className="container mx-auto px-4 py-6 md:py-10">
      <Breadcrumb
        items={[
          { label: "خانه", href: "/" },
          { label: "فروشگاه", href: "/shop" },
          { label: product.category, href: `/shop?category=${product.categorySlug}` },
          { label: product.name },
        ]}
        className="mb-6"
      />

      <div className="grid gap-8 lg:grid-cols-2 lg:gap-12">
        <ProductGallery images={product.images} name={product.name} />

        <div className="space-y-5">
          <div>
            <Link
              href={`/shop?brand=${product.brandSlug}`}
              className="text-sm text-primary hover:underline"
            >
              {product.brand}
            </Link>
            <h1 className="mt-1 text-xl font-bold leading-snug md:text-2xl">{product.name}</h1>
            <p className="mt-2 text-sm text-muted-foreground">{product.shortDescription}</p>
          </div>

          <Rating rating={product.rating} reviewsCount={product.reviewsCount} size="md" />

          <div className="flex items-center gap-3">
            <Price
              price={product.price}
              discountPrice={product.discountPrice}
              size="lg"
            />
            {product.discountPercent && (
              <DiscountBadge percent={product.discountPercent} />
            )}
          </div>

          <div className="flex items-center gap-2">
            {inStock ? (
              <Badge variant="success">موجود در انبار</Badge>
            ) : (
              <Badge variant="secondary">ناموجود</Badge>
            )}
            {inStock && product.stock <= 10 && (
              <span className="text-xs text-amber-600">
                {toPersianDigits(product.stock)} عدد باقی مانده
              </span>
            )}
          </div>

          {inStock && (
            <QuantitySelector
              value={quantity}
              onChange={setQuantity}
              max={product.stock}
            />
          )}

          <div className="flex flex-wrap gap-3">
            <Button size="lg" className="flex-1 min-w-[140px]" onClick={handleAddToCart} disabled={!inStock}>
              <ShoppingCart className="size-5" />
              افزودن به سبد
            </Button>
            <Button
              variant="outline"
              size="lg"
              onClick={() => {
                toggleFavorite(product.id);
                showToast(favorited ? "از علاقه‌مندی‌ها حذف شد" : "به علاقه‌مندی‌ها اضافه شد", "info");
              }}
              aria-label={favorited ? "حذف از علاقه‌مندی‌ها" : "افزودن به علاقه‌مندی‌ها"}
            >
              <Heart className={`size-5 ${favorited ? "fill-red-500 text-red-500" : ""}`} />
            </Button>
            <Button
              variant="outline"
              size="lg"
              onClick={handleCompare}
              disabled={!canAddMore && !inCompare}
              aria-label="افزودن به مقایسه"
            >
              <GitCompare className={`size-5 ${inCompare ? "text-primary" : ""}`} />
            </Button>
          </div>

          <div className="rounded-xl border border-border/50 bg-muted/30 p-4 text-sm">
            <div className="flex items-center gap-2 text-muted-foreground">
              <Share2 className="size-4" />
              ارسال رایگان برای سفارش‌های بالای ۲ میلیون تومان
            </div>
          </div>
        </div>
      </div>

      <div className="mt-12">
        <ProductTabs product={product} />
      </div>

      {related.length > 0 && (
        <section className="mt-12">
          <h2 className="mb-6 text-lg font-bold">محصولات مرتبط</h2>
          <ProductSlider products={related} compact />
        </section>
      )}
    </div>
  );
}
