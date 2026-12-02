"use client";

import { useCallback, useEffect, useRef } from "react";
import { ChevronLeft, ChevronRight, X } from "lucide-react";
import { ProductImage } from "@/components/product/ProductImage";

/** Tam ekran fotoğraf galerisi: ok tuşları, ESC ve dokunmatik kaydırma desteklenir */
export function Lightbox({
  images,
  index,
  onClose,
  onChange,
  title,
}: {
  images: string[];
  index: number;
  onClose: () => void;
  onChange: (next: number) => void;
  title: string;
}) {
  const startX = useRef<number | null>(null);
  const count = images.length;

  const go = useCallback(
    (dir: number) => onChange((index + dir + count) % count),
    [index, count, onChange]
  );

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (e.key === "ArrowRight") go(1);
      if (e.key === "ArrowLeft") go(-1);
    };
    document.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
    };
  }, [go, onClose]);

  if (!count) return null;

  return (
    <div
      className="fixed inset-0 z-[100] flex flex-col bg-black/95"
      role="dialog"
      aria-modal="true"
      aria-label={`${title} fotoğraf galerisi`}
      onTouchStart={(e) => (startX.current = e.touches[0].clientX)}
      onTouchEnd={(e) => {
        if (startX.current === null) return;
        const dx = e.changedTouches[0].clientX - startX.current;
        startX.current = null;
        if (Math.abs(dx) > 50) go(dx < 0 ? 1 : -1);
      }}
    >
      <div className="flex items-center justify-between px-4 py-3 text-white">
        <p className="text-sm">
          {title} · {index + 1} / {count}
        </p>
        <button
          type="button"
          onClick={onClose}
          className="rounded-full p-2 hover:bg-white/10"
          aria-label="Kapat"
        >
          <X className="h-6 w-6" />
        </button>
      </div>

      <div className="relative flex-1" onClick={onClose}>
        <div className="absolute inset-0" onClick={(e) => e.stopPropagation()}>
          <ProductImage
            src={images[index]}
            alt={`${title} fotoğraf ${index + 1}`}
            fill
            className="object-contain"
            sizes="100vw"
          />
        </div>
        {count > 1 ? (
          <>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                go(-1);
              }}
              className="absolute left-2 top-1/2 -translate-y-1/2 rounded-full bg-white/15 p-3 text-white hover:bg-white/25"
              aria-label="Önceki fotoğraf"
            >
              <ChevronLeft className="h-6 w-6" />
            </button>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                go(1);
              }}
              className="absolute right-2 top-1/2 -translate-y-1/2 rounded-full bg-white/15 p-3 text-white hover:bg-white/25"
              aria-label="Sonraki fotoğraf"
            >
              <ChevronRight className="h-6 w-6" />
            </button>
          </>
        ) : null}
      </div>
    </div>
  );
}
