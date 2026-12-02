"use client";

import { useState, type FormEvent, type ReactNode } from "react";
import type { Project } from "@/lib/types";
import { PROJECT_CATEGORIES, PROJECT_STATUSES } from "@/lib/projects";
import { slugify } from "@/lib/utils";
import { uploadVideoToOneDrive } from "@/lib/video-upload";
import { PhotoManager } from "./PhotoManager";

function Field({ label, children, hint }: { label: string; children: ReactNode; hint?: string }) {
  return (
    <div>
      <label className="label-field">{label}</label>
      {children}
      {hint ? <p className="mt-1 text-xs text-brand-mist">{hint}</p> : null}
    </div>
  );
}

const toDateInput = (iso?: string) => (iso ? iso.slice(0, 10) : "");

export function ProjectForm({
  initial,
  onSave,
}: {
  initial: Project;
  onSave: (p: Project) => Promise<void>;
}) {
  const [form, setForm] = useState<Project>(initial);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [videoBusy, setVideoBusy] = useState("");
  const set = <K extends keyof Project>(k: K, v: Project[K]) => setForm((f) => ({ ...f, [k]: v }));

  const onVideoFile = async (file: File) => {
    setError("");
    try {
      const url = await uploadVideoToOneDrive(file, (pct) => setVideoBusy(`Video yükleniyor %${pct}`));
      set("videoUrl", url);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Video yüklenemedi");
    } finally {
      setVideoBusy("");
    }
  };

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError("");
    if (!form.title.trim()) return setError("Proje adı gerekli.");
    if (!form.cover && !form.gallery.length && !form.after.length) {
      return setError("En az bir fotoğraf ekleyin (galeri ya da sonraki durum).");
    }
    setSaving(true);
    try {
      await onSave({
        ...form,
        title: form.title.trim(),
        slug: slugify(form.slug || form.title),
        cover: form.cover || form.after[0] || form.gallery[0] || form.before[0] || "",
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Kaydedilemedi");
      setSaving(false);
    }
  };

  const allPhotos = Array.from(new Set([...form.gallery, ...form.after, ...form.before]));

  return (
    <form onSubmit={onSubmit} className="space-y-8">
      <section className="space-y-5 rounded-lg border border-black/10 bg-white p-6">
        <h2 className="text-lg font-bold text-brand-navy">Temel bilgiler</h2>
        <div className="grid gap-5 sm:grid-cols-2">
          <Field label="Proje adı *">
            <input className="input-field" required value={form.title} onChange={(e) => set("title", e.target.value)} />
          </Field>
          <Field label="Uygulama türü (kategori) *" hint="Listeden seçin ya da kendiniz yazın.">
            <input className="input-field" list="proje-kategorileri" required value={form.category} onChange={(e) => set("category", e.target.value)} />
            <datalist id="proje-kategorileri">
              {PROJECT_CATEGORIES.map((c) => <option key={c} value={c} />)}
            </datalist>
          </Field>
          <Field label="Şehir">
            <input className="input-field" value={form.city} onChange={(e) => set("city", e.target.value)} />
          </Field>
          <Field label="İlçe">
            <input className="input-field" placeholder="Örn. Gölbaşı" value={form.district} onChange={(e) => set("district", e.target.value)} />
          </Field>
          <Field label="Uygulama alanı (m²)">
            <input className="input-field" inputMode="decimal" key={`area-${form.id}`} defaultValue={form.areaM2 ?? ""} onChange={(e) => set("areaM2", Number(e.target.value.replace(",", ".")) || undefined)} />
          </Field>
          <Field label="Durum">
            <select className="input-field" value={form.status} onChange={(e) => set("status", e.target.value)}>
              {PROJECT_STATUSES.map((s) => <option key={s}>{s}</option>)}
            </select>
          </Field>
          <Field label="Başlangıç tarihi">
            <input type="date" className="input-field" value={toDateInput(form.startDate)} onChange={(e) => set("startDate", e.target.value || undefined)} />
          </Field>
          <Field label="Bitiş tarihi">
            <input type="date" className="input-field" value={toDateInput(form.endDate)} onChange={(e) => set("endDate", e.target.value || undefined)} />
          </Field>
          <Field label="Müşteri / firma adı" hint="İsteğe bağlı. Sitede göstermek için aşağıdaki kutuyu işaretleyin.">
            <input className="input-field" value={form.client || ""} onChange={(e) => set("client", e.target.value)} />
          </Field>
          <label className="flex items-center gap-2 self-end pb-3 text-sm">
            <input type="checkbox" checked={form.showClient === true} onChange={(e) => set("showClient", e.target.checked)} />
            Müşteri adını sitede göster
          </label>
        </div>
        <Field label="Proje açıklaması">
          <textarea rows={5} className="input-field resize-y" value={form.description} onChange={(e) => set("description", e.target.value)} />
        </Field>
        <div className="grid gap-5 sm:grid-cols-2">
          <Field label="Uygulanan işler">
            <textarea rows={3} className="input-field resize-y" value={form.works || ""} onChange={(e) => set("works", e.target.value)} />
          </Field>
          <Field label="Kullanılan malzemeler">
            <textarea rows={3} className="input-field resize-y" value={form.materials || ""} onChange={(e) => set("materials", e.target.value)} />
          </Field>
        </div>
        <Field label="Teknik detaylar">
          <textarea rows={3} className="input-field resize-y" value={form.technical || ""} onChange={(e) => set("technical", e.target.value)} />
        </Field>
      </section>

      <section className="space-y-8 rounded-lg border border-black/10 bg-white p-6">
        <h2 className="text-lg font-bold text-brand-navy">Fotoğraflar</h2>
        <PhotoManager
          label="Uygulama fotoğrafları (galeri)"
          hint="Bitmiş işin fotoğrafları. Yıldız ile kapak seçin. Sürükleyerek sıralayın."
          images={form.gallery}
          onChange={(v) => set("gallery", v)}
          cover={form.cover}
          onCoverChange={(v) => set("cover", v)}
          keyPrefix={`proje-${form.id}-g`}
        />
        <PhotoManager
          label="Önceki durum fotoğrafları"
          hint="İşten önceki hâli. Önce/sonra karşılaştırması için sıralaması 'Sonraki durum' ile aynı olmalı."
          images={form.before}
          onChange={(v) => set("before", v)}
          keyPrefix={`proje-${form.id}-b`}
        />
        <PhotoManager
          label="Sonraki durum fotoğrafları"
          hint="Önceki durumla aynı açıdan çekilmiş bitmiş hâli."
          images={form.after}
          onChange={(v) => set("after", v)}
          cover={form.cover}
          onCoverChange={(v) => set("cover", v)}
          keyPrefix={`proje-${form.id}-a`}
        />
        {form.cover && !allPhotos.includes(form.cover) ? (
          <p className="text-xs text-amber-700">Seçili kapak fotoğrafı listelerde yok; yeni bir kapak seçin.</p>
        ) : null}
      </section>

      <section className="space-y-5 rounded-lg border border-black/10 bg-white p-6">
        <h2 className="text-lg font-bold text-brand-navy">Video</h2>
        <Field label="Video bağlantısı (YouTube / Vimeo / MP4)">
          <input className="input-field" placeholder="https://www.youtube.com/watch?v=…" value={form.videoUrl || ""} onChange={(e) => set("videoUrl", e.target.value)} />
        </Field>
        <div className="flex flex-wrap items-center gap-3">
          <label className="btn-light cursor-pointer px-4 py-2.5 text-sm">
            {videoBusy || "Video dosyası yükle (en fazla 200 MB)"}
            <input type="file" accept="video/*" className="hidden" disabled={Boolean(videoBusy)} onChange={(e) => { const f = e.target.files?.[0]; if (f) void onVideoFile(f); e.target.value = ""; }} />
          </label>
        </div>
      </section>

      <section className="space-y-5 rounded-lg border border-black/10 bg-white p-6">
        <h2 className="text-lg font-bold text-brand-navy">Yayın ve SEO</h2>
        <div className="grid gap-5 sm:grid-cols-2">
          <Field label="Sayfa adresi (slug)" hint="Boş bırakırsanız proje adından üretilir.">
            <input className="input-field" value={form.slug} onChange={(e) => set("slug", e.target.value)} />
          </Field>
          <Field label="Yayın tarihi">
            <input type="date" className="input-field" value={toDateInput(form.publishedAt)} onChange={(e) => set("publishedAt", e.target.value ? new Date(e.target.value).toISOString() : new Date().toISOString())} />
          </Field>
          <Field label={`SEO başlığı (${(form.seoTitle || "").length}/70)`}>
            <input className="input-field" maxLength={120} value={form.seoTitle || ""} onChange={(e) => set("seoTitle", e.target.value)} />
          </Field>
          <Field label={`SEO açıklaması (${(form.seoDescription || "").length}/160)`}>
            <textarea rows={2} maxLength={320} className="input-field resize-y" value={form.seoDescription || ""} onChange={(e) => set("seoDescription", e.target.value)} />
          </Field>
        </div>
        <div className="flex flex-wrap gap-6 text-sm">
          <label className="flex items-center gap-2"><input type="checkbox" checked={form.published} onChange={(e) => set("published", e.target.checked)} /> Yayında</label>
          <label className="flex items-center gap-2"><input type="checkbox" checked={form.featured === true} onChange={(e) => set("featured", e.target.checked)} /> Ana sayfada öne çıkar</label>
        </div>
      </section>

      {error ? <p className="rounded border border-red-300 bg-red-50 px-4 py-3 text-sm text-red-700">{error}</p> : null}

      <div className="flex flex-wrap items-center gap-3">
        <button type="submit" disabled={saving || Boolean(videoBusy)} className="btn-gold px-8 py-3.5">
          {saving ? "Kaydediliyor…" : "Projeyi kaydet"}
        </button>
        <span className="text-xs text-brand-mist">Kaydedince site 1 dakika içinde güncellenir.</span>
      </div>
    </form>
  );
}
