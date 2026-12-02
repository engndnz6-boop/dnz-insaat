"use client";

import { ProductImage } from "@/components/product/ProductImage";
import Link from "next/link";
import type { Product } from "@/lib/types";
import { formatPrice, priceSuffix, productDimensions } from "@/lib/utils";
import { useCatalog } from "@/lib/catalog-context";

export function ProductCard({ product }: { product: Product }) {
  const { getCategory } = useCatalog();
  const cat = getCategory(product.categoryId);
  const sub = product.subcategoryId
    ? getCategory(product.subcategoryId)
    : undefined;
  const badge = sub?.name || cat?.name || "Ürün";

  return (
    <Link
      href={`/urun/${product.slug}`}
      className="group flex flex-col overflow-hidden rounded-lg border border-black/5 bg-white shadow-red transition hover:-translate-y-0.5 hover:border-brand-gold/40"
    >
      <div className="relative aspect-[4/5] overflow-hidden">
        {product.demo ? (
          <span className="absolute left-2 top-2 z-10 rounded bg-amber-100 px-2 py-0.5 text-[10px] font-bold uppercase text-amber-800">
            Örnek ürün
          </span>
        ) : null}
        <ProductImage
          src={product.images[0] || ""}
          alt={product.name}
          fill
          className="object-cover transition duration-500 group-hover:scale-105"
          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
        />
        <span className="absolute left-3 top-3 bg-brand-ink/80 px-2 py-1 text-[10px] font-semibold uppercase tracking-wider text-brand-navy">
          {badge}
        </span>
        {product.videoUrl ? (
          <span className="absolute bottom-3 right-3 bg-brand-gold px-2 py-1 text-[10px] font-semibold uppercase tracking-wider text-[#151920]">
            Video
          </span>
        ) : null}
      </div>
      <div className="flex flex-1 flex-col p-4">
        <h3 className="font-display text-lg text-brand-bone transition group-hover:text-brand-gold">
          {product.name}
        </h3>
        {product.kind !== "project" && (product.code || productDimensions(product)) ? (
          <p className="mt-1 text-xs text-brand-mist">
            {[product.code, productDimensions(product)].filter(Boolean).join(", ")}
          </p>
        ) : null}
        <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-brand-mist">
          {product.shortDescription}
        </p>
        <p className="mt-auto pt-4 text-sm font-semibold text-brand-navy">
          {product.kind === "project" ? (
            <span className="text-xs font-semibold uppercase tracking-wider text-brand-gold">
              İmalat / proje
            </span>
          ) : (
            product.quoteOnly ? (
              <span className="text-sm font-semibold text-brand-gold">Fiyat teklifi al</span>
            ) : (
              <>
                {formatPrice(product.price)}
                <span className="ml-1 text-xs font-normal text-brand-mist">
                  {priceSuffix(product)}
                </span>
              </>
            )
          )}
        </p>
      </div>
    </Link>
  );
}
