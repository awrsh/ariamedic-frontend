import { ProductPageClient } from "@/components/product/ProductPageClient";
import { fetchProductBySlug } from "@/lib/catalog";
import type { Metadata } from "next";

interface PageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  try {
    const product = await fetchProductBySlug(slug);
    if (!product) return { title: "محصول یافت نشد" };
    return {
      title: `${product.name} | آریا مدیکال`,
      description: product.shortDescription,
    };
  } catch {
    return { title: "آریا مدیکال" };
  }
}

export default async function ProductPage({ params }: PageProps) {
  const { slug } = await params;
  return <ProductPageClient slug={slug} />;
}
