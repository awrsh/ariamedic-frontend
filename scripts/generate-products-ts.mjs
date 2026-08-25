/**
 * Generate src/data/products.ts from digikala-products.json
 * Run: node scripts/generate-products-ts.mjs
 */
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.join(__dirname, "..");
const JSON_PATH = path.join(ROOT, "src/data/digikala-products.json");
const OUT_PATH = path.join(ROOT, "src/data/products.ts");

const products = JSON.parse(fs.readFileSync(JSON_PATH, "utf8"));

const header = `import type { Product } from "@/types";

export const products: Product[] = `;

const body = JSON.stringify(products, null, 2)
  .replace(/"([^"]+)":/g, "$1:") // not needed for TS actually
  ;

// Use proper TS export with typed array
const tsContent = `import type { Product } from "@/types";

export const products: Product[] = ${JSON.stringify(products, null, 2)};

export function getProductBySlug(slug: string): Product | undefined {
  return products.find((p) => p.slug === slug);
}

export function getProductsByCategory(categorySlug: string): Product[] {
  return products.filter((p) => p.categorySlug === categorySlug);
}

export function getProductsByBrand(brandSlug: string): Product[] {
  return products.filter((p) => p.brandSlug === brandSlug);
}

export function getBestSellers(): Product[] {
  return products.filter((p) => p.isBestSeller);
}

export function getSpecialOffers(): Product[] {
  return products.filter((p) => p.isSpecialOffer);
}

export function searchProducts(query: string): Product[] {
  const q = query.trim().toLowerCase();
  if (!q) return [];
  return products.filter(
    (p) =>
      p.name.includes(q) ||
      p.brand.toLowerCase().includes(q) ||
      p.category.includes(q) ||
      p.tags.some((t) => t.includes(q))
  );
}

export function getRelatedProducts(product: Product, limit = 4): Product[] {
  return products
    .filter((p) => p.categorySlug === product.categorySlug && p.id !== product.id)
    .slice(0, limit);
}
`;

fs.writeFileSync(OUT_PATH, tsContent, "utf8");

// Update category counts
const categoriesPath = path.join(ROOT, "src/data/categories.ts");
let catContent = fs.readFileSync(categoriesPath, "utf8");
const counts = {};
products.forEach((p) => (counts[p.categorySlug] = (counts[p.categorySlug] || 0) + 1));

catContent = catContent.replace(/productCount: \d+/g, (match) => {
  // We'll replace per slug instead
  return match;
});

for (const [slug, count] of Object.entries(counts)) {
  const regex = new RegExp(`(slug: "${slug}"[\\s\\S]*?productCount: )\\d+`);
  catContent = catContent.replace(regex, `$1${count}`);
}

fs.writeFileSync(categoriesPath, catContent, "utf8");

// Update brands from products
const brandMap = new Map();
products.forEach((p) => {
  if (!brandMap.has(p.brandSlug)) {
    brandMap.set(p.brandSlug, { id: String(brandMap.size + 1), name: p.brand, slug: p.brandSlug, logo: p.brand.charAt(0) });
  }
});

const brandsPath = path.join(ROOT, "src/data/brands.ts");
const topBrands = [...brandMap.values()]
  .sort((a, b) => {
    const ca = products.filter((p) => p.brandSlug === a.slug).length;
    const cb = products.filter((p) => p.brandSlug === b.slug).length;
    return cb - ca;
  })
  .slice(0, 12);

const brandsTs = `import type { Brand } from "@/types";

export const brands: Brand[] = ${JSON.stringify(topBrands, null, 2)};

export function getBrandBySlug(slug: string) {
  return brands.find((b) => b.slug === slug);
}
`;
fs.writeFileSync(brandsPath, brandsTs, "utf8");

console.log(`✅ Generated ${products.length} products → ${OUT_PATH}`);
console.log("Category counts:", counts);
