"use client";

import { useState } from "react";
import { ProductImage } from "@/components/product/ProductImage";

/** Önce / sonra karşılaştırma: çizgiyi kaydırın */
export function BeforeAfter({
  before,
  after,
  alt,
  className = "aspect-[4/3]",
}: {
  before: string;
  after: string;
  alt: string;
  className?: string;
}) {
  const [pos, setPos] = useState(50);

  return (
    <div className={`relative w-full select-none overflow-hidden bg-brand-steel/40 ${className}`}>
      <ProductImage
        src={after}
        alt={`${alt} — sonra`}
        fill
        className="object-cover"
        sizes="(max-width: 1024px) 100vw, 60vw"
      />
      <div className="absolute inset-0 overflow-hidden" style={{ width: `${pos}%` }}>
        <div className="relative h-full" style={{ width: `${10000 / Math.max(pos, 1)}%` }}>
          <ProductImage
            src={before}
            alt={`${alt} — önce`}
            fill
            className="object-cover"
            sizes="(max-width: 1024px) 100vw, 60vw"
          />
        </div>
      </div>

      <div
        className="pointer-events-none absolute inset-y-0 w-0.5 bg-brand-gold"
        style={{ left: `${pos}%` }}
      >
        <span className="absolute left-1/2 top-1/2 flex h-9 w-9 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border-2 border-brand-gold bg-brand-navy text-xs font-bold text-white shadow">
          ↔
        </span>
      </div>

      <input
        type="range"
        min={3}
        max={97}
        value={pos}
        onChange={(e) => setPos(Number(e.target.value))}
        className="absolute inset-0 z-10 h-full w-full cursor-ew-resize opacity-0"
        aria-label="Önce ve sonra karşılaştırması"
      />

      <span className="pointer-events-none absolute left-3 top-3 bg-black/70 px-2 py-1 text-[10px] font-semibold uppercase tracking-wider text-white">
        Önce
      </span>
      <span className="pointer-events-none absolute right-3 top-3 bg-brand-gold px-2 py-1 text-[10px] font-semibold uppercase tracking-wider text-white">
        Sonra
      </span>
    </div>
  );
}
