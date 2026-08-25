import type { Brand, Category, Product, SortOption } from "@/types";

const API_URL =
  process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:3001/api";

export type ProductListMeta = {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
};

export type ProductListQuery = {
  q?: string;
  categories?: string;
  brands?: string;
  minPrice?: number;
  maxPrice?: number;
  inStock?: boolean;
  specialOffer?: boolean;
  bestSeller?: boolean;
  minRating?: number;
  sort?: SortOption;
  page?: number;
  limit?: number;
  ids?: string;
};

export type BentoTile = {
  id: string;
  image: string;
  title: string;
  subtitle: string;
  href: string;
};

export type HomeSectionConfig = {
  id: string;
  type: "hero" | "categories" | "bento" | "products" | "needs";
  enabled: boolean;
  title?: string;
  subtitle?: string;
  href?: string;
  source?: "bestSeller" | "specialOffer" | "category" | "brand" | "manual";
  categorySlug?: string;
  brandSlug?: string;
  productSlugs?: string[];
  limit?: number;
  showCountdown?: boolean;
  bentoTiles?: BentoTile[];
};

export type SiteSettings = {
  promoBanner: {
    enabled: boolean;
    text: string;
    href?: string;
    cta?: string;
    image?: string;
  };
  heroBanners: Array<{
    id: string;
    image: string;
    imageAlt: string;
    href?: string;
    overlay?: {
      badge?: string;
      title?: string;
      description?: string;
      cta?: { label: string; href: string };
    };
  }>;
  sections: {
    hero: boolean;
    categories: boolean;
    bento: boolean;
    bestSellers: boolean;
    specialOffers: boolean;
    needs: boolean;
  };
  homeSections: HomeSectionConfig[];
  needCategories: Array<{
    id: string;
    title: string;
    description: string;
    icon: string;
    products: string[];
    color: string;
  }>;
  contact: {
    phone: string;
    phoneTel: string;
    email: string;
    hours: string;
    office: string;
    warehouse: string;
  };
  faqs: Array<{ q: string; a: string }>;
  infoPages: {
    about: {
      title: string;
      description: string;
      intro: string;
      footer: string;
      stats: Array<{ value: string; label: string }>;
      values: Array<{ title: string; text: string }>;
    };
    contact: { title: string; description: string };
    howToOrder: {
      title: string;
      description: string;
      steps: Array<{ title: string; text: string }>;
    };
    shipping: {
      title: string;
      description: string;
      note: string;
      methods: Array<{
        id: string;
        name: string;
        price: number;
        duration: string;
        minOrder?: number;
      }>;
    };
    faq: { title: string; description: string };
    terms: {
      title: string;
      description: string;
      articles: Array<{ title: string; text: string }>;
    };
    rules: {
      title: string;
      description: string;
      days: string;
      intro: string;
      conditions: string[];
      shippingNote: string;
      refundNote: string;
    };
  };
};

function toQuery(params: ProductListQuery) {
  const search = new URLSearchParams();
  Object.entries(params).forEach(([key, value]) => {
    if (value === undefined || value === null || value === "") return;
    search.set(key, String(value));
  });
  return search.toString();
}

export async function fetchProducts(
  query: ProductListQuery = {}
): Promise<{ data: Product[]; meta: ProductListMeta }> {
  const qs = toQuery(query);
  const response = await fetch(`${API_URL}/products${qs ? `?${qs}` : ""}`, {
    cache: "no-store",
  });
  if (!response.ok) {
    throw new Error(`Failed to load products (${response.status})`);
  }
  return (await response.json()) as { data: Product[]; meta: ProductListMeta };
}

export async function fetchProductBySlug(slug: string): Promise<Product | null> {
  const response = await fetch(`${API_URL}/products/${encodeURIComponent(slug)}`, {
    cache: "no-store",
  });
  if (response.status === 404) return null;
  if (!response.ok) {
    throw new Error(`Failed to load product (${response.status})`);
  }
  return (await response.json()) as Product;
}

export async function fetchRelatedProducts(
  categorySlug: string,
  excludeSlug: string,
  limit = 8
): Promise<Product[]> {
  const { data } = await fetchProducts({
    categories: categorySlug,
    limit: limit + 2,
    sort: "popular",
  });
  return data.filter((p) => p.slug !== excludeSlug).slice(0, limit);
}

export async function fetchCategories(): Promise<Category[]> {
  const response = await fetch(`${API_URL}/categories`, { cache: "no-store" });
  if (!response.ok) return [];
  return (await response.json()) as Category[];
}

export async function fetchBrands(): Promise<Brand[]> {
  const response = await fetch(`${API_URL}/brands`, { cache: "no-store" });
  if (!response.ok) return [];
  return (await response.json()) as Brand[];
}

export async function fetchSiteSettings(): Promise<SiteSettings> {
  const response = await fetch(`${API_URL}/settings`, { cache: "no-store" });
  if (!response.ok) {
    throw new Error(`Failed to load settings (${response.status})`);
  }
  return (await response.json()) as SiteSettings;
}

export async function fetchProductsByIds(ids: string[]): Promise<Product[]> {
  if (ids.length === 0) return [];
  const { data } = await fetchProducts({
    ids: ids.join(","),
    limit: Math.min(100, Math.max(ids.length, 1)),
  });
  const order = new Map(ids.map((id, index) => [id, index]));
  return [...data].sort(
    (a, b) => (order.get(a.id) ?? 0) - (order.get(b.id) ?? 0)
  );
}

export function resolveMediaUrl(url: string) {
  if (!url) return url;
  if (
    url.startsWith("http://") ||
    url.startsWith("https://") ||
    url.startsWith("data:")
  ) {
    return url;
  }
  if (url.startsWith("/uploads/")) {
    return `${API_URL.replace(/\/api\/?$/, "")}${url}`;
  }
  return url;
}
