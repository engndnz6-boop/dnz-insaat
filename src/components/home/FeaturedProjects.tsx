import Link from "next/link";
import { ArrowRight } from "lucide-react";
import type { Project } from "@/lib/types";
import { ProjectCard } from "@/components/projects/ProjectCard";
import { SectionHead } from "./SectionHead";

/** Ana sayfa vitrini: öne çıkarılan (yoksa en yeni) projeler */
export function FeaturedProjects({
  projects,
  limit = 3,
}: {
  projects: Project[];
  limit?: number;
}) {
  const featured = projects.filter((p) => p.featured);
  const rest = projects.filter((p) => !p.featured);
  const items = [...featured, ...rest].slice(0, limit);

  return (
    <section id="projeler" className="container-page scroll-mt-24 py-20 sm:py-24">
      <SectionHead
        no="02"
        kicker="Yapılan işler"
        title="Kalitemiz, ortaya çıkardığımız işlerde."
        text="Tamamlanan projelerden gerçek fotoğraflar ve uygulama detayları."
        action={
          <Link href="/projelerimiz" className="btn-navy px-5 py-3">
            Tüm işlerimiz
            <ArrowRight className="h-4 w-4" />
          </Link>
        }
      />
      {items.length === 0 ? (
        <p className="mt-10 rounded-lg border border-dashed border-black/15 p-10 text-center text-brand-mist">
          Projelerimiz çok yakında burada.
        </p>
      ) : (
        <div className="mt-10 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {items.map((p) => (
            <ProjectCard key={p.id} project={p} />
          ))}
        </div>
      )}
    </section>
  );
}
