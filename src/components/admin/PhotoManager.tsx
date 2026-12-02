"use client";

import { useRef, useState } from "react";
import { ArrowLeft, ArrowRight, ImagePlus, Star, Trash2 } from "lucide-react";
import { ProductImage } from "@/components/product/ProductImage";
import { uploadImage } from "@/lib/image-upload";

const MAX = 30;

/** Çoklu fotoğraf: sürükle-bırak yükleme, sürükleyerek sıralama, kapak seçme, silme */
export function PhotoManager({
  label,
  hint,
  images,
  onChange,
  cover,
  onCoverChange,
  keyPrefix,
}: {
  label: string;
  hint?: string;
  images: string[];
  onChange: (next: string[]) => void;
  cover?: string;
  onCoverChange?: (src: string) => void;
  keyPrefix: string;
}) {
  const [busy, setBusy] = useState("");
  const [error, setError] = useState("");
  const [over, setOver] = useState(false);
  const dragFrom = useRef<number | null>(null);
  const input = useRef<HTMLInputElement>(null);

  const upload = async (list: FileList | File[]) => {
    const files = Array.from(list).slice(0, Math.max(0, MAX - images.length));
    if (!files.length) {
      setError(`En fazla ${MAX} fotoğraf eklenebilir.`);
      return;
    }
    setError("");
    const added: string[] = [];
    try {
      for (let i = 0; i < files.length; i++) {
        setBusy(`Yükleniyor ${i + 1}/${files.length}…`);
        added.push(await uploadImage(files[i], `${keyPrefix}-${Date.now()}-${i}`));
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : "Yükleme hatası");
    } finally {
      // Yüklenebilenleri koru
      if (added.length) onChange([...images, ...added]);
      setBusy("");
    }
  };

  const move = (from: number, to: number) => {
    if (to < 0 || to >= images.length || from === to) return;
    const next = [...images];
    const [item] = next.splice(from, 1);
    next.splice(to, 0, item);
    onChange(next);
  };

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h3 className="label-field !mb-0">{label}</h3>
        <span className="text-xs text-brand-mist">{images.length} / {MAX}</span>
      </div>
      {hint ? <p className="text-xs text-brand-mist">{hint}</p> : null}

      <div
        onDragOver={(e) => {
          if (e.dataTransfer.types.includes("Files")) {
            e.preventDefault();
            setOver(true);
          }
        }}
        onDragLeave={() => setOver(false)}
        onDrop={(e) => {
          setOver(false);
          if (e.dataTransfer.files?.length) {
            e.preventDefault();
            void upload(e.dataTransfer.files);
          }
        }}
        className={`rounded-lg border-2 border-dashed p-4 transition ${over ? "border-brand-gold bg-brand-gold/5" : "border-black/15"}`}
      >
        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={() => input.current?.click()}
            disabled={Boolean(busy)}
            className="btn-light px-4 py-2.5 text-sm"
          >
            <ImagePlus className="h-4 w-4" />
            {busy || "Fotoğraf ekle"}
          </button>
          <span className="text-xs text-brand-mist">veya fotoğrafları buraya sürükleyip bırakın</span>
          <input
            ref={input}
            type="file"
            accept="image/*"
            multiple
            className="hidden"
            onChange={(e) => {
              if (e.target.files?.length) void upload(e.target.files);
              e.target.value = "";
            }}
          />
        </div>

        {images.length > 0 ? (
          <ul className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
            {images.map((src, i) => (
              <li
                key={src + i}
                draggable
                onDragStart={(e) => {
                  dragFrom.current = i;
                  e.dataTransfer.effectAllowed = "move";
                }}
                onDragOver={(e) => {
                  if (dragFrom.current !== null) e.preventDefault();
                }}
                onDrop={(e) => {
                  if (dragFrom.current !== null) {
                    e.preventDefault();
                    e.stopPropagation();
                    move(dragFrom.current, i);
                    dragFrom.current = null;
                  }
                }}
                className="group relative cursor-grab overflow-hidden rounded-md border border-black/10 bg-white"
              >
                <div className="relative aspect-[4/3]">
                  <ProductImage src={src} alt={`${label} ${i + 1}`} fill sizes="200px" className="object-cover" />
                  {cover && cover === src ? (
                    <span className="absolute left-1.5 top-1.5 rounded bg-brand-gold px-1.5 py-0.5 text-[10px] font-bold text-white">KAPAK</span>
                  ) : null}
                </div>
                <div className="flex items-center justify-between gap-1 bg-white p-1.5">
                  <div className="flex gap-1">
                    <button type="button" onClick={() => move(i, i - 1)} disabled={i === 0} className="rounded p-1.5 text-brand-navy hover:bg-black/5 disabled:opacity-30" aria-label="Öne al"><ArrowLeft className="h-4 w-4" /></button>
                    <button type="button" onClick={() => move(i, i + 1)} disabled={i === images.length - 1} className="rounded p-1.5 text-brand-navy hover:bg-black/5 disabled:opacity-30" aria-label="Sona al"><ArrowRight className="h-4 w-4" /></button>
                  </div>
                  <div className="flex gap-1">
                    {onCoverChange ? (
                      <button type="button" onClick={() => onCoverChange(src)} className="rounded p-1.5 text-brand-gold hover:bg-black/5" aria-label="Kapak yap" title="Kapak yap"><Star className="h-4 w-4" /></button>
                    ) : null}
                    <button
                      type="button"
                      onClick={() => {
                        onChange(images.filter((_, k) => k !== i));
                        if (cover === src && onCoverChange) onCoverChange("");
                      }}
                      className="rounded p-1.5 text-red-600 hover:bg-red-50"
                      aria-label="Sil"
                      title="Listeden kaldır"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              </li>
            ))}
          </ul>
        ) : null}
      </div>
      {error ? <p className="text-sm text-red-600">{error}</p> : null}
    </div>
  );
}
