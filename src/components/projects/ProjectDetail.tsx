"use client";

import Link from "next/link";
import { useState } from "react";
import { ArrowLeft, Calendar, MapPin, MessageCircle, Phone, Ruler, Tag, CheckCircle2 } from "lucide-react";
import type { Project } from "@/lib/types";
import { formatProjectDate, projectLocation } from "@/lib/projects";
import { brand } from "@/lib/brand";
import { buildWhatsAppUrl } from "@/lib/whatsapp";
import { ProductImage } from "@/components/product/ProductImage";
import { ProductVideo } from "@/components/product/ProductVideo";
import { BeforeAfter } from "./BeforeAfter";
import { Lightbox } from "./Lightbox";
import { ProjectCard } from "./ProjectCard";

export function ProjectDetail({ project, related }: { project: Project; related: Project[] }) {
  const [lightbox, setLightbox] = useState<{ images: string[]; index: number } | null>(null);
  const loc = projectLocation(project);

  // Galeri: kapak + uygulama fotoğrafları + sonraki durum fotoğrafları (tekrarsız)
  const gallery = Array.from(
    new Set([project.cover, ...project.gallery, ...project.after].filter(Boolean))
  );
  const hasPair = project.before.length > 0 && project.after.length > 0;
  const pairCount = hasPair ? Math.min(project.before.length, project.after.length, 4) : 0;

  const facts: { icon: typeof MapPin; label: string; value: string }[] = [
    { icon: Tag, label: "Uygulama türü", value: project.category },
    { icon: MapPin, label: "Konum", value: loc },
    project.areaM2
      ? { icon: Ruler, label: "Uygulama alanı", value: `${project.areaM2.toLocaleString("tr-TR")} m²` }
      : null,
    project.endDate || project.startDate
      ? {
          icon: Calendar,
          label: "Tarih",
          value:
            [formatProjectDate(project.startDate), formatProjectDate(project.endDate)]
              .filter(Boolean)
              .join(" – "),
        }
      : null,
    { icon: CheckCircle2, label: "Durum", value: project.status },
    project.showClient && project.client
      ? { icon: Tag, label: "Müşteri / firma", value: project.client }
      : null,
  ].filter((x): x is { icon: typeof MapPin; label: string; value: string } => Boolean(x && x.value));

  const waText = `Merhaba, "${project.title}" projesi gibi bir iş için teklif almak istiyorum.`;

  return (
    <article>
      <header className="bg-gradient-to-b from-[#E8F4F3] to-[#DCEEEE] pb-10 pt-8 sm:pt-12">
        <div className="container-page">
          <Link href="/projelerimiz" className="inline-flex items-center gap-2 text-sm font-semibold text-brand-navy/70 hover:text-brand-navy">
            <ArrowLeft className="h-4 w-4" /> Tüm projeler
          </Link>
          {project.demo ? (
            <p className="mt-4 inline-block rounded bg-amber-100 px-2 py-0.5 text-[11px] font-bold uppercase tracking-wide text-amber-800">
              Örnek görsel · DNZ işi değildir
            </p>
          ) : null}
          <p className="mt-4 text-xs font-semibold uppercase tracking-[0.22em] text-brand-gold">
            {project.category}
          </p>
          <h1 className="type-wide mt-3 max-w-4xl text-[2rem] font-bold leading-[1.1] tracking-[-0.02em] text-brand-navy sm:text-5xl">
            {project.title}
          </h1>
        </div>
      </header>

      <div className="container-page grid gap-10 py-10 lg:grid-cols-[minmax(0,7fr)_minmax(0,4fr)]">
        <div className="space-y-10">
          {project.cover ? (
            <button
              type="button"
              onClick={() => setLightbox({ images: gallery, index: Math.max(0, gallery.indexOf(project.cover)) })}
              className="relative block aspect-[16/10] w-full overflow-hidden rounded-lg bg-brand-steel/40 shadow-red"
              aria-label="Fotoğrafı büyüt"
            >
              <ProductImage src={project.cover} alt={`${project.title}, ${loc}`} fill priority sizes="(max-width:1024px) 100vw, 60vw" className="object-cover" />
            </button>
          ) : null}

          {project.description ? (
            <section>
              <h2 className="text-xl font-bold text-brand-navy">Proje hakkında</h2>
              <p className="mt-3 whitespace-pre-line leading-relaxed text-brand-bone/85">{project.description}</p>
            </section>
          ) : null}

          {project.works || project.materials || project.technical ? (
            <section className="grid gap-5 sm:grid-cols-2">
              {[
                ["Uygulanan işler", project.works],
                ["Kullanılan malzemeler", project.materials],
                ["Teknik detaylar", project.technical],
              ]
                .filter(([, v]) => v)
                .map(([t, v]) => (
                  <div key={t as string} className="rounded-lg border border-black/5 bg-white p-5 shadow-red">
                    <h3 className="font-bold text-brand-navy">{t}</h3>
                    <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-brand-mist">{v}</p>
                  </div>
                ))}
            </section>
          ) : null}

          {pairCount > 0 ? (
            <section>
              <h2 className="text-xl font-bold text-brand-navy">Önce ve sonra</h2>
              <p className="mt-1 text-sm text-brand-mist">Çizgiyi kaydırarak karşılaştırın.</p>
              <div className="mt-4 grid gap-5">
                {Array.from({ length: pairCount }).map((_, i) => (
                  <BeforeAfter
                    key={i}
                    before={project.before[i]}
                    after={project.after[i]}
                    alt={project.title}
                    className="aspect-[16/10] rounded-lg"
                  />
                ))}
              </div>
            </section>
          ) : null}

          {project.videoUrl ? (
            <section>
              <h2 className="text-xl font-bold text-brand-navy">Proje videosu</h2>
              <div className="mt-4">
                <ProductVideo url={project.videoUrl} title={project.title} />
              </div>
            </section>
          ) : null}

          {gallery.length > 1 ? (
            <section>
              <h2 className="text-xl font-bold text-brand-navy">Fotoğraf galerisi</h2>
              <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3">
                {gallery.map((src, i) => (
                  <button
                    key={src + i}
                    type="button"
                    onClick={() => setLightbox({ images: gallery, index: i })}
                    className="group relative aspect-[4/3] overflow-hidden rounded-md bg-brand-steel/40"
                    aria-label={`Fotoğraf ${i + 1} büyüt`}
                  >
                    <ProductImage src={src} alt={`${project.title} fotoğraf ${i + 1}`} fill sizes="(max-width:640px) 50vw, 25vw" className="object-cover transition duration-500 group-hover:scale-105" />
                  </button>
                ))}
              </div>
            </section>
          ) : null}
        </div>

        <aside className="h-fit space-y-5 lg:sticky lg:top-32">
          <dl className="rounded-lg border border-black/5 bg-white p-6 shadow-red">
            {facts.map((f) => (
              <div key={f.label} className="flex items-start gap-3 border-b border-black/5 py-3 first:pt-0 last:border-0 last:pb-0">
                <f.icon className="mt-0.5 h-4 w-4 shrink-0 text-brand-gold" aria-hidden />
                <div>
                  <dt className="text-xs text-brand-mist">{f.label}</dt>
                  <dd className="font-semibold text-brand-navy">{f.value}</dd>
                </div>
              </div>
            ))}
          </dl>
          <div className="rounded-lg bg-brand-navy p-6 text-white shadow-red">
            <h2 className="type-wide text-lg font-bold">Benzer bir iş mi planlıyorsunuz?</h2>
            <p className="mt-1 text-sm text-white/75">Keşif ve teklif için bize ulaşın.</p>
            <div className="mt-4 flex flex-col gap-2">
              <Link href="/iletisim" className="btn-gold justify-center py-3">Teklif al</Link>
              <a href={buildWhatsAppUrl(waText)} target="_blank" rel="noopener noreferrer" className="btn-light justify-center py-3">
                <MessageCircle className="h-4 w-4" /> WhatsApp
              </a>
              <a href={`tel:${brand.phoneTel}`} className="btn-light justify-center py-3">
                <Phone className="h-4 w-4" /> {brand.phone}
              </a>
            </div>
          </div>
        </aside>
      </div>

      {related.length > 0 ? (
        <section className="bg-brand-soft py-14">
          <div className="container-page">
            <h2 className="text-xl font-bold text-brand-navy">Diğer projelerimiz</h2>
            <div className="mt-6 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
              {related.map((p) => (
                <ProjectCard key={p.id} project={p} />
              ))}
            </div>
          </div>
        </section>
      ) : null}

      {lightbox ? (
        <Lightbox
          images={lightbox.images}
          index={lightbox.index}
          title={project.title}
          onClose={() => setLightbox(null)}
          onChange={(index) => setLightbox((l) => (l ? { ...l, index } : l))}
        />
      ) : null}
    </article>
  );
}
