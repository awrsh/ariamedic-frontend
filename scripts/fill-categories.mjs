/**
 * Fill categories that have fewer than 10 products.
 * Run: node scripts/fill-categories.mjs
 */
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.join(__dirname, "..");
const OUTPUT = path.join(ROOT, "src/data/digikala-products.json");

const HEADERS = {
  Accept: "application/json",
  "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36",
  "Accept-Language": "fa-IR,fa;q=0.9",
  "X-Web-Client": "desktop",
};

const TARGETS = [
  { slug: "elderly-care", name: "مراقبت از سالمندان", queries: ["واکر", "ویلچر", "عصا طبی", "صندلی حمام"] },
  { slug: "mother-child", name: "مادر و کودک", queries: ["تب سنج کودک", "ترازو نوزاد", "شیردوش", "پستانک"] },
  { slug: "dressing", name: "لوازم پانسمان", queries: ["گاز استریل", "باند", "چسب زخم", "پانسمان"] },
];

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const rialToToman = (r) => Math.round(r / 10);

async function fetchJson(url) {
  for (let i = 1; i <= 4; i++) {
    try {
      const res = await fetch(url, { headers: HEADERS });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json();
      if (data.status !== 200) throw new Error(`API ${data.status}`);
      return data.data;
    } catch (e) {
      if (i === 4) throw e;
      await sleep(1000 * i);
    }
  }
}

async function downloadImage(url, dest) {
  const imgUrl = `${url.split("?")[0]}?x-oss-process=image/resize,m_lfit,h_800,w_800/quality,q_90`;
  const res = await fetch(imgUrl, { headers: HEADERS });
  if (!res.ok) throw new Error(`img ${res.status}`);
  fs.mkdirSync(path.dirname(dest), { recursive: true });
  fs.writeFileSync(dest, Buffer.from(await res.arrayBuffer()));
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
    brand: item.data_layer?.brand || item.brand?.title_fa || "نامشخص",
    brandSlug: (item.data_layer?.brand || "unknown").toLowerCase().replace(/\s+/g, "-"),
    category: category.name,
    categorySlug: category.slug,
    description: `${item.title_fa} - محصول اصل با ضمانت اصالت از آریا مدیکال.`,
    shortDescription: item.title_fa.slice(0, 120),
    price: rrp || selling,
    discountPrice: hasDiscount ? selling : undefined,
    discountPercent: hasDiscount ? price?.discount_percent : undefined,
    images: imagePaths,
    rating: Math.min(5, Math.max(1, rating)),
    reviewsCount: item.rating?.count || 0,
    stock: price?.order_limit || 50,
    specifications: [],
    tags: [category.name],
    usage: "طبق دفترچه راهنمای محصول استفاده کنید.",
    reviews: [],
    faqs: [{ question: "آیا این محصول اصل است؟", answer: "بله، با ضمانت اصالت کالا." }],
    isBestSeller: (item.rating?.count || 0) > 500,
    isSpecialOffer: hasDiscount && (price?.discount_percent || 0) >= 10,
    offerEndsAt: hasDiscount ? new Date(Date.now() + 3 * 86400000).toISOString() : undefined,
  };
}

async function fillCategory(allProducts, target) {
  const current = allProducts.filter((p) => p.categorySlug === target.slug);
  const needed = 10 - current.length;
  if (needed <= 0) {
    console.log(`✓ ${target.name}: already ${current.length}`);
    return [];
  }

  console.log(`\n📦 ${target.name} — need ${needed} more`);
  const usedIds = new Set(allProducts.map((p) => Number(p.id)));
  const added = [];

  for (const query of target.queries) {
    if (added.length >= needed) break;
    for (let page = 1; page <= 5 && added.length < needed; page++) {
      let results = [];
      try {
        const url = `https://api.digikala.com/v1/search/?q=${encodeURIComponent(query)}&page=${page}`;
        results = (await fetchJson(url)).products || [];
      } catch (e) {
        console.warn(`  search fail page ${page}: ${e.message}`);
        continue;
      }

      for (const item of results) {
        if (added.length >= needed) break;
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
          added.push(mapItem(item, target, [rel]));
          usedIds.add(item.id);
          console.log(`  ✓ ${added.length}/${needed} — ${item.title_fa.slice(0, 55)}`);
        } catch (e) {
          console.warn(`  ✗ ${item.id}: ${e.message}`);
        }
      }
      await sleep(500);
    }
  }

  return added;
}

async function main() {
  const allProducts = JSON.parse(fs.readFileSync(OUTPUT, "utf8"));

  for (const target of TARGETS) {
    const added = await fillCategory(allProducts, target);
    allProducts.push(...added);
    fs.writeFileSync(OUTPUT, JSON.stringify(allProducts, null, 2));
  }

  const counts = {};
  allProducts.forEach((p) => (counts[p.categorySlug] = (counts[p.categorySlug] || 0) + 1));
  console.log("\n✅ Final:", counts, "— total:", allProducts.length);
}

main().catch(console.error);
