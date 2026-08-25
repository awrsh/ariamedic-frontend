/**
 * Fetch products from Digikala medical categories and download images.
 * Run: node scripts/fetch-digikala-products.mjs
 */
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.join(__dirname, "..");
const PUBLIC_DIR = path.join(ROOT, "public", "products");
const OUTPUT_JSON = path.join(ROOT, "src", "data", "digikala-products.json");

const HEADERS = {
  Accept: "application/json",
  "User-Agent":
    "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
  "Accept-Language": "fa-IR,fa;q=0.9",
  "X-Web-Client": "desktop",
};

const CATEGORIES = [
  { slug: "blood-pressure", name: "فشارسنج", query: "فشارسنج", icon: "HeartPulse" },
  { slug: "glucose-meter", name: "دستگاه قند خون", query: "دستگاه تست قند خون", icon: "Droplets" },
  { slug: "thermometer", name: "تب‌سنج", query: "تب سنج", icon: "Thermometer" },
  { slug: "respiratory", name: "تجهیزات تنفسی", query: "نبولایزر", icon: "Wind" },
  { slug: "orthopedic", name: "ارتوپدی", query: "زانوبند", icon: "Bone" },
  { slug: "rehabilitation", name: "تجهیزات توانبخشی", query: "ماساژور", icon: "Activity" },
  { slug: "elderly-care", name: "مراقبت از سالمندان", query: "واکر", icon: "Users" },
  { slug: "mother-child", name: "مادر و کودک", query: "ترازو نوزاد", icon: "Baby" },
  { slug: "dressing", name: "لوازم پانسمان", query: "پانسمان", icon: "Bandage" },
  { slug: "home-medical", name: "تجهیزات پزشکی خانگی", query: "ترازو دیجیتال", icon: "Home" },
];

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function fetchJson(url, retries = 3) {
  for (let attempt = 1; attempt <= retries; attempt++) {
    try {
      const res = await fetch(url, { headers: HEADERS });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json();
      if (data.status !== 200) throw new Error(`API status ${data.status}`);
      return data.data;
    } catch (err) {
      if (attempt === retries) throw err;
      await sleep(1000 * attempt);
    }
  }
}

async function searchProducts(query, page = 1) {
  try {
    const url = `https://api.digikala.com/v1/search/?q=${encodeURIComponent(query)}&page=${page}`;
    const data = await fetchJson(url);
    return data.products || [];
  } catch {
    return [];
  }
}

async function getProductDetail(id) {
  const url = `https://api.digikala.com/v2/product/${id}/`;
  return fetchJson(url).then((d) => d.product);
}

function cleanImageUrl(url) {
  return url.split("?")[0];
}

function getHighResImageUrl(url) {
  const base = cleanImageUrl(url);
  return `${base}?x-oss-process=image/resize,m_lfit,h_800,w_800/quality,q_90`;
}

async function downloadImage(url, destPath) {
  for (let attempt = 1; attempt <= 3; attempt++) {
    try {
      const res = await fetch(getHighResImageUrl(url), { headers: HEADERS });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const buffer = Buffer.from(await res.arrayBuffer());
      fs.mkdirSync(path.dirname(destPath), { recursive: true });
      fs.writeFileSync(destPath, buffer);
      return;
    } catch (err) {
      if (attempt === 3) throw err;
      await sleep(500 * attempt);
    }
  }
}

function rialToToman(rial) {
  return Math.round(rial / 10);
}

function extractSpecs(product) {
  const specs = [];
  for (const group of product.specifications || []) {
    for (const attr of group.attributes || []) {
      specs.push({
        label: attr.title?.trim() || "",
        value: (attr.values || []).join("، ").trim(),
      });
    }
  }
  return specs.filter((s) => s.label && s.value);
}

function getDescription(product, specs) {
  const extra = specs.find((s) => s.label === "سایر توضیحات");
  if (extra) return extra.value;
  const reviewDesc = product.review?.description;
  if (reviewDesc) return reviewDesc;
  return `${product.title_fa} - محصول اصل با ضمانت اصالت از فروشگاه آریا مدیکال.`;
}

function getShortDescription(product, specs) {
  const parts = specs.slice(0, 3).map((s) => `${s.label}: ${s.value}`);
  if (parts.length) return parts.join(" | ");
  return product.title_fa.slice(0, 120);
}

function mapFromDetail(product, category, imagePaths) {
  const price = product.default_variant?.price;
  const sellingPrice = price?.selling_price ? rialToToman(price.selling_price) : 0;
  const rrpPrice = price?.rrp_price ? rialToToman(price.rrp_price) : sellingPrice;
  const hasDiscount = rrpPrice > sellingPrice;
  const discountPercent = hasDiscount
    ? price?.discount_percent || Math.round(((rrpPrice - sellingPrice) / rrpPrice) * 100)
    : undefined;

  const specs = extractSpecs(product);
  const rating = product.rating?.rate ? Math.round((product.rating.rate / 20) * 10) / 10 : 4;
  const reviewsCount = product.rating?.count || 0;
  const stock = product.default_variant?.price?.order_limit || 50;

  return buildProduct({
    id: product.id,
    name: product.title_fa,
    brand: product.brand?.title_fa || "نامشخص",
    brandSlug: product.brand?.code || "unknown",
    category,
    price: rrpPrice || sellingPrice,
    discountPrice: hasDiscount ? sellingPrice : undefined,
    discountPercent: hasDiscount ? discountPercent : undefined,
    imagePaths,
    rating: Math.min(5, Math.max(1, rating)),
    reviewsCount,
    stock: Math.min(stock, 200),
    specs,
  });
}

function mapFromSearch(item, category, imagePaths) {
  const price = item.default_variant?.price;
  const sellingPrice = price?.selling_price ? rialToToman(price.selling_price) : 0;
  const rrpPrice = price?.rrp_price ? rialToToman(price.rrp_price) : sellingPrice;
  const hasDiscount = rrpPrice > sellingPrice;
  const discountPercent = hasDiscount
    ? price?.discount_percent || Math.round(((rrpPrice - sellingPrice) / rrpPrice) * 100)
    : undefined;
  const rating = item.rating?.rate ? Math.round((item.rating.rate / 20) * 10) / 10 : 4;

  return buildProduct({
    id: item.id,
    name: item.title_fa,
    brand: item.data_layer?.brand || "نامشخص",
    brandSlug: (item.data_layer?.brand || "unknown").toLowerCase().replace(/\s+/g, "-"),
    category,
    price: rrpPrice || sellingPrice,
    discountPrice: hasDiscount ? sellingPrice : undefined,
    discountPercent: hasDiscount ? discountPercent : undefined,
    imagePaths,
    rating: Math.min(5, Math.max(1, rating)),
    reviewsCount: item.rating?.count || 0,
    stock: 50,
    specs: [],
  });
}

function buildProduct({
  id,
  name,
  brand,
  brandSlug,
  category,
  price,
  discountPrice,
  discountPercent,
  imagePaths,
  rating,
  reviewsCount,
  stock,
  specs,
}) {
  return {
    id: String(id),
    name,
    slug: `dkp-${id}`,
    brand,
    brandSlug,
    category: category.name,
    categorySlug: category.slug,
    description: specs.length
      ? getDescription({ title_fa: name, review: {} }, specs)
      : `${name} - محصول اصل با ضمانت اصالت از فروشگاه آریا مدیکال.`,
    shortDescription: specs.length ? getShortDescription({ title_fa: name }, specs) : name.slice(0, 120),
    price,
    discountPrice,
    discountPercent,
    images: imagePaths,
    rating,
    reviewsCount,
    stock,
    specifications: specs.slice(0, 12),
    tags: [category.name, brand].filter(Boolean),
    usage: "طبق دفترچه راهنمای محصول و توصیه پزشک استفاده کنید.",
    reviews: [],
    faqs: [
      {
        question: "آیا این محصول اصل است؟",
        answer: "تمامی محصولات با ضمانت اصالت کالا عرضه می‌شوند.",
      },
    ],
    isBestSeller: reviewsCount > 500,
    isSpecialOffer: !!discountPercent && discountPercent >= 10,
    digikalaUrl: `https://www.digikala.com/product/dkp-${id}/`,
  };
}

async function downloadProductImages(id, imageUrls) {
  const imagePaths = [];
  for (let i = 0; i < Math.min(imageUrls.length, 3); i++) {
    const relPath = `/products/${id}/${i === 0 ? "main" : i}.jpg`;
    const absPath = path.join(ROOT, "public", relPath);
    if (fs.existsSync(absPath)) {
      imagePaths.push(relPath);
      continue;
    }
    try {
      await downloadImage(imageUrls[i], absPath);
      imagePaths.push(relPath);
      await sleep(150);
    } catch (e) {
      console.warn(`  ⚠ image failed for ${id}: ${e.message}`);
    }
  }
  return imagePaths;
}

async function processCategory(category, usedIds) {
  console.log(`\n📦 ${category.name} (${category.query})`);
  const products = [];
  let page = 1;

  while (products.length < 10 && page <= 5) {
    const results = await searchProducts(category.query, page);
    if (!results.length) break;

    for (const item of results) {
      if (products.length >= 10) break;
      if (usedIds.has(item.id)) continue;
      if (item.status !== "marketable") continue;

      let mapped;
      let imageUrls = item.images?.main?.url || [];

      try {
        await sleep(350);
        const detail = await getProductDetail(item.id);
        usedIds.add(item.id);
        if (detail.images?.length) imageUrls = detail.images;
        const imagePaths = await downloadProductImages(item.id, imageUrls);
        if (!imagePaths.length) continue;
        mapped = mapFromDetail(detail, category, imagePaths);
      } catch {
        usedIds.add(item.id);
        const imagePaths = await downloadProductImages(item.id, imageUrls);
        if (!imagePaths.length) continue;
        mapped = mapFromSearch(item, category, imagePaths);
      }

      products.push(mapped);
      console.log(`  ✓ ${products.length}/10 - ${mapped.name.slice(0, 55)}...`);
    }

    page++;
    await sleep(600);
  }

  return products;
}

async function main() {
  console.log("🚀 Fetching Digikala medical products...\n");
  fs.mkdirSync(PUBLIC_DIR, { recursive: true });

  const allProducts = [];
  const usedIds = new Set();

  for (const category of CATEGORIES) {
    const categoryProducts = await processCategory(category, usedIds);
    allProducts.push(...categoryProducts);
    fs.writeFileSync(OUTPUT_JSON, JSON.stringify(allProducts, null, 2), "utf8");
    console.log(`  💾 Saved ${allProducts.length} total products`);
    await sleep(1000);
  }

  console.log(`\n✅ Done! ${allProducts.length} products saved to ${OUTPUT_JSON}`);
}

main().catch((err) => {
  console.error("Fatal:", err);
  process.exit(1);
});
