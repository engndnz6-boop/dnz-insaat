"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { Eye, EyeOff, Pencil, Plus, Trash2 } from "lucide-react";
import type { Project } from "@/lib/types";
import { fetchAdminProjects, saveAdminProjects } from "@/lib/projects-client";
import { ProductImage } from "@/components/product/ProductImage";

export default function AdminProjectsPage() {
  const [projects, setProjects] = useState<Project[] | null>(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const load = useCallback(async () => {
    try {
      setProjects(await fetchAdminProjects());
    } catch (e) {
      setError(e instanceof Error ? e.message : "Yüklenemedi");
    }
  }, []);
  useEffect(() => { void load(); }, [load]);

  const persist = async (next: Project[]) => {
    setBusy(true);
    setError("");
    try {
      setProjects(await saveAdminProjects(next.map((p) => ({ ...p, demo: undefined }))));
    } catch (e) {
      setError(e instanceof Error ? e.message : "Kaydedilemedi");
    } finally {
      setBusy(false);
    }
  };

  if (!projects) return <p className="text-brand-mist">{error || "Yükleniyor…"}</p>;
  const hasDemo = projects.some((p) => p.demo);

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl text-brand-bone">Projeler</h1>
          <p className="mt-2 text-sm text-brand-mist">{projects.length} proje · sitede “Yapılan İşler” bölümünde görünür</p>
        </div>
        <Link href="/admin/projeler/yeni" className="btn-gold px-5 py-3"><Plus className="h-4 w-4" /> Yeni proje</Link>
      </div>

      {error ? <p className="mt-4 text-sm text-red-600">{error}</p> : null}
      {hasDemo ? (
        <p className="mt-6 rounded border border-amber-300 bg-amber-50 px-4 py-3 text-sm text-amber-800">
          Aşağıdakiler <strong>örnek (demo)</strong> projelerdir; sitede “DNZ işi değildir” rozetiyle görünür. İlk gerçek projeni kaydettiğinde örnekler otomatik kalkar.
        </p>
      ) : null}

      {projects.length === 0 ? (
        <div className="mt-10 rounded-lg border border-dashed border-black/15 p-12 text-center text-sm text-brand-mist">
          Henüz proje yok. “Yeni proje” ile ilk işini ekle.
        </div>
      ) : (
        <ul className="mt-8 space-y-3">
          {projects.map((p) => (
            <li key={p.id} className="flex flex-wrap items-center gap-4 rounded-lg border border-black/10 bg-white p-3">
              <div className="relative h-16 w-24 shrink-0 overflow-hidden rounded bg-brand-steel/40">
                {p.cover ? <ProductImage src={p.cover} alt={p.title} fill sizes="96px" className="object-cover" /> : null}
              </div>
              <div className="min-w-0 flex-1">
                <p className="truncate font-semibold text-brand-navy">{p.title} {p.demo ? <span className="ml-2 rounded bg-amber-100 px-1.5 py-0.5 text-[10px] font-bold text-amber-800">ÖRNEK</span> : null}</p>
                <p className="text-xs text-brand-mist">
                  {p.category} · {[p.district, p.city].filter(Boolean).join(" / ")} · {p.gallery.length + p.after.length + p.before.length} fotoğraf
                  {p.published ? "" : " · TASLAK"}
                  {p.featured ? " · öne çıkan" : ""}
                </p>
              </div>
              {p.demo ? null : (
                <div className="flex items-center gap-1">
                  <button type="button" disabled={busy} title={p.published ? "Yayından kaldır" : "Yayınla"} onClick={() => persist(projects.map((x) => (x.id === p.id ? { ...x, published: !x.published } : x)))} className="rounded p-2 text-brand-navy hover:bg-black/5">
                    {p.published ? <Eye className="h-4 w-4" /> : <EyeOff className="h-4 w-4" />}
                  </button>
                  <Link href={`/admin/projeler/${p.id}`} className="rounded p-2 text-brand-navy hover:bg-black/5" title="Düzenle"><Pencil className="h-4 w-4" /></Link>
                  <button type="button" disabled={busy} title="Sil" onClick={() => { if (confirm(`“${p.title}” silinsin mi?`)) void persist(projects.filter((x) => x.id !== p.id)); }} className="rounded p-2 text-red-600 hover:bg-red-50"><Trash2 className="h-4 w-4" /></button>
                </div>
              )}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
