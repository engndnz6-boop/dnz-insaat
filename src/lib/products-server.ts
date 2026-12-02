import { unstable_cache } from "next/cache";
import { products as seedProducts } from "@/lib/data/products";
import { isOneDriveConfigured, readJsonFromOneDrive } from "@/lib/onedrive";
import type { Product } from "@/lib/types";

const FILE = "products.json";

type ProductsFile = { products: Product[]; updatedAt?: string };

async function loadProducts(): Promise<Product[]> {
  try {
    if (isOneDriveConfigured()) {
      const data = await readJsonFromOneDrive<ProductsFile>(FILE);
      if (data?.products?.length)
        return data.products.filter((p) => p.published !== false);
    }
  } catch {
    /* seed fallback */
  }
  return seedProducts.filter((p) => p.published !== false);
}

/** Sipariş doğrulaması gibi anlık veri gereken yerler için */
export const getProductsFresh = loadProducts;

/** 60 sn önbellekli okuma (kayıtta "products" etiketiyle anında yenilenir) */
export const getProducts = unstable_cache(loadProducts, ["products-all-v1"], {
  revalidate: 60,
  tags: ["products"],
});

export async function getProductBySlug(
  slug: string
): Promise<Product | undefined> {
  const products = await getProducts();
  return products.find((p) => p.slug === slug);
}

export async function getProductSlugs(): Promise<string[]> {
  const products = await getProducts();
  return products.map((p) => p.slug);
}
