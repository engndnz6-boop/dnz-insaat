import Link from "next/link";
import { ArrowRight, MapPin } from "lucide-react";
import type { Project } from "@/lib/types";
import { projectLocation } from "@/lib/projects";
import { ProductImage } from "@/components/product/ProductImage";

export function ProjectCard({ project }: { project: Project }) {
  const loc = projectLocation(project);
  const hasPair = project.before.length > 0 && project.after.length > 0;

  return (
    <Link
      href={`/proje/${project.slug}`}
      className="group flex flex-col overflow-hidden rounded-lg border border-black/10 bg-white shadow-red transition hover:-translate-y-0.5"
    >
      <div className="relative aspect-[4/3] overflow-hidden bg-brand-steel/40">
        {project.cover ? (
          <ProductImage
            src={project.cover}
            alt={`${project.title}, ${loc}`}
            fill
            sizes="(max-width: 768px) 100vw, (max-width: 1024px) 50vw, 33vw"
            className="object-cover transition duration-700 group-hover:scale-[1.04]"
          />
        ) : null}
        <span className="absolute left-3 top-3 bg-brand-navy px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wide text-white">
          {project.category}
        </span>
        {hasPair ? (
          <span className="absolute right-3 top-3 bg-brand-gold px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wide text-white">
            Önce / Sonra
          </span>
        ) : null}
      </div>

      <div className="flex flex-1 flex-col p-5">
        {project.demo ? (
          <p className="mb-2 inline-block self-start rounded bg-amber-100 px-2 py-0.5 text-[11px] font-bold uppercase tracking-wide text-amber-800">
            Örnek görsel · DNZ işi değildir
          </p>
        ) : null}
        <h3 className="text-lg font-bold leading-snug text-brand-navy">{project.title}</h3>
        {loc ? (
          <p className="mt-1.5 flex items-center gap-1.5 text-sm text-brand-mist">
            <MapPin className="h-4 w-4 text-brand-gold" aria-hidden />
            {loc}
            {project.areaM2 ? ` · ${project.areaM2.toLocaleString("tr-TR")} m²` : ""}
          </p>
        ) : null}
        {project.description ? (
          <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-brand-mist">
            {project.description}
          </p>
        ) : null}
        <span className="mt-4 inline-flex items-center gap-2 pt-1 text-sm font-bold text-brand-navy transition group-hover:text-brand-gold">
          Projeyi incele
          <ArrowRight className="h-4 w-4 transition group-hover:translate-x-1" />
        </span>
      </div>
    </Link>
  );
}
