import type { Product, ProductVariant } from "@/lib/types";

const num = (v: unknown): number | undefined => {
  if (v === "" || v === null || v === undefined) return undefined;
  const n = Number(v);
  return Number.isFinite(n) ? n : undefined;
};
const str = (v: unknown, max = 5000): string =>
  typeof v === "string" ? v.slice(0, max) : "";

function sanitizeVariants(raw: unknown): ProductVariant[] | undefined {
  if (!Array.isArray(raw)) return undefined;
  const out: ProductVariant[] = [];
  const ids = new Set<string>();
  for (const v of raw.slice(0, 50)) {
    if (!v || typeof v !== "object") continue;
    const r = v as Record<string, unknown>;
    const label = str(r.label, 120).trim();
    if (!label) continue;
    let id = str(r.id, 60).trim() || `v${out.length + 1}`;
    while (ids.has(id)) id += "x";
    ids.add(id);
    const price = num(r.price);
    const stock = num(r.stock);
    out.push({
      id,
      label,
      code: str(r.code, 60).trim() || undefined,
      price: price !== undefined && price >= 0 ? price : undefined,
      stock: stock !== undefined && stock >= 0 ? Math.floor(stock) : undefined,
    });
  }
  return out.length ? out : undefined;
}

/** Sunucu tarafı ürün doğrulaması: bozuk kayıtları eler, sayıları sınırlar */
export function sanitizeProducts(raw: unknown[]): Product[] {
  const out: Product[] = [];
  const ids = new Set<string>();
  const slugs = new Set<string>();
  for (const item of raw) {
    if (!item || typeof item !== "object") continue;
    const p = item as Record<string, unknown>;
    const id = str(p.id, 80).trim();
    const name = str(p.name, 200).trim();
    if (!id || !name || ids.has(id)) continue;
    ids.add(id);
    let slug = str(p.slug, 200).trim() || id;
    const base = slug;
    let n = 2;
    while (slugs.has(slug)) slug = `${base}-${n++}`;
    slugs.add(slug);

    const price = num(p.price);
    const stock = num(p.stock);
    const minOrder = num(p.minOrder);
    const vat = num(p.vatRate);
    const next: Product = {
      ...(p as unknown as Product),
      id,
      slug,
      name,
      price: price !== undefined && price >= 0 ? price : 0,
      images: Array.isArray(p.images)
        ? (p.images.filter((x) => typeof x === "string") as string[]).slice(0, 30)
        : [],
      inStock: p.inStock !== false,
      stock: stock !== undefined && stock >= 0 ? Math.floor(stock) : undefined,
      minOrder: minOrder !== undefined && minOrder >= 1 ? Math.floor(minOrder) : undefined,
      vatRate: vat !== undefined && vat >= 0 && vat <= 100 ? vat : undefined,
      published: p.published === false ? false : undefined,
      variants: sanitizeVariants(p.variants),
    };
    out.push(next);
  }
  return out;
}
