/**
 * Fetch missing Digikala categories with fallback queries.
 */
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.join(__dirname, "..");
const OUTPUT_JSON = path.join(ROOT, "src", "data", "digikala-products.json");

const HEADERS = {
  Accept: "application/json",
  "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36",
  "Accept-Language": "fa-IR,fa;q=0.9",
  "X-Web-Client": "desktop",
};

const MISSING = [
  { slug: "thermometer", name: "تب‌سنج", queries: ["تب سنج دیجیتال", "دماسنج", "تب سنج گوش"] },
  { slug: "respiratory", name: "تجهیزات تنفسی", queries: ["نبولایزر", "پالس اکسیمتر", "بخور سرد"] },
  { slug: "rehabilitation", name: "تجهیزات توانبخشی", queries: ["ماساژور برقی", "دستگاه تنس", "صندلی ماساژور"] },
  { slug: "elderly-care", name: "مراقبت از سالمندان", queries: ["واکر", "ویلچر", "عصا طبی"] },
  { slug: "mother-child", name: "مادر و کودک", queries: ["تب سنج کودک", "ترازو نوزاد", "بید اطفال"] },
  { slug: "dressing", name: "لوازم پانسمان", queries: ["گاز استریل", "باند", "پانسمان"] },
];

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function fetchJson(url, retries = 3) {
  for (let i = 1; i <= retries; i++) {
    try {
      const res = await fetch(url, { headers: HEADERS });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json();
      if (data.status !== 200) throw new Error(`API ${data.status}`);
      return data.data;
    } catch (e) {
      if (i === retries) throw e;
      await sleep(800 * i);
    }
  }
}

function rialToToman(rial) {
  return Math.round(rial / 10);
}

function getHighResImageUrl(url) {
  return `${url.split("?")[0]}?x-oss-process=image/resize,m_lfit,h_800,w_800/quality,q_90`;
}

async function downloadImage(url, destPath) {
  const res = await fetch(getHighResImageUrl(url), { headers: HEADERS });
  if (!res.ok) throw new Error(`img ${res.status}`);
  fs.mkdirSync(path.dirname(destPath), { recursive: true });
  fs.writeFileSync(destPath, Buffer.from(await res.arrayBuffer()));
}

function mapItem(item, category, imagePaths) {
  const price = item.default_variant?.price;
  const selling = price?.selling_price ? rialToToman(price.selling_price) : 0;
  const rrp = price?.rrp_price ? rialToToman(price.rrp_price) : selling;
  const hasDiscount = rrp > selling;
  const rating = item.rating?.rate ? Math.round((item.rating.rate / 20) * 10) / 10 : 4;

  return {
    id: String(item.id),
    name: item.title_fa,
    slug: `dkp-${item.id}`,
    brand: item.data_layer?.brand || "نامشخص",
    brandSlug: (item.data_layer?.brand || "unknown").toLowerCase().replace(/\s+/g, "-"),
    category: category.name,
    categorySlug: category.slug,
    description: `${item.title_fa} - محصول اصل با ضمانت اصالت.`,
    shortDescription: item.title_fa.slice(0, 120),
    price: rrp || selling,
    discountPrice: hasDiscount ? selling : undefined,
    discountPercent: hasDiscount ? price?.discount_percent : undefined,
    images: imagePaths,
    rating: Math.min(5, Math.max(1, rating)),
    reviewsCount: item.rating?.count || 0,
    stock: 50,
    specifications: [],
    tags: [category.name],
    usage: "طبق دفترچه راهنما استفاده کنید.",
    reviews: [],
    faqs: [{ question: "آیا اصل است؟", answer: "بله، با ضمانت اصالت." }],
    isBestSeller: (item.rating?.count || 0) > 500,
    isSpecialOffer: hasDiscount && (price?.discount_percent || 0) >= 10,
    digikalaUrl: `https://www.digikala.com/product/dkp-${item.id}/`,
  };
}

async function fetchCategory(category, usedIds) {
  console.log(`\n📦 ${category.name}`);
  const products = [];

  for (const query of category.queries) {
    if (products.length >= 10) break;
    for (let page = 1; page <= 3 && products.length < 10; page++) {
      const url = `https://api.digikala.com/v1/search/?q=${encodeURIComponent(query)}&page=${page}`;
      let results = [];
      try {
        const data = await fetchJson(url);
        results = data.products || [];
      } catch {
        continue;
      }

      for (const item of results) {
        if (products.length >= 10) break;
        if (usedIds.has(item.id) || item.status !== "marketable") continue;

        const urls = item.images?.main?.url || [];
        if (!urls.length) continue;

        const rel = `/products/${item.id}/main.jpg`;
        const abs = path.join(ROOT, "public", rel);
        try {
          if (!fs.existsSync(abs)) {
            await downloadImage(urls[0], abs);
            await sleep(200);
          }
          products.push(mapItem(item, category, [rel]));
          usedIds.add(item.id);
          console.log(`  ✓ ${products.length}/10 - ${item.title_fa.slice(0, 55)}...`);
        } catch (e) {
          console.warn(`  ✗ ${item.id}: ${e.message}`);
        }
      }
      await sleep(500);
    }
  }
  return products;
}

async function main() {
  const existing = fs.existsSync(OUTPUT_JSON)
    ? JSON.parse(fs.readFileSync(OUTPUT_JSON, "utf8"))
    : [];
  const usedIds = new Set(existing.map((p) => Number(p.id)));

  for (const cat of MISSING) {
    const added = await fetchCategory(cat, usedIds);
    existing.push(...added);
    fs.writeFileSync(OUTPUT_JSON, JSON.stringify(existing, null, 2));
    console.log(`  💾 Total: ${existing.length}`);
    await sleep(1000);
  }

  const counts = {};
  existing.forEach((p) => (counts[p.categorySlug] = (counts[p.categorySlug] || 0) + 1));
  console.log("\n✅ Final counts:", counts);
}

main().catch(console.error);
