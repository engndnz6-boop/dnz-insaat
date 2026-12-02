import type { Metadata } from "next";
import { getPublishedProjects } from "@/lib/projects-server";
import { ProjectsGrid } from "@/components/projects/ProjectsGrid";
import { SectionHead } from "@/components/home/SectionHead";
import Link from "next/link";

export const revalidate = 60;

export const metadata: Metadata = {
  title: "Yapılan İşler: Tamamlanan Asma Tavan, Bölme Duvar ve Tadilat Projeleri",
  description:
    "DNZ İnşaat Malzemeleri’nin Ankara ve Gölbaşı’nda tamamladığı asma tavan, bölme duvar, tadilat ve dekorasyon projelerinden gerçek fotoğraflar, önce/sonra görselleri ve uygulama bilgileri.",
  alternates: { canonical: "/projelerimiz" },
};

export default async function ProjelerimizPage() {
  const projects = await getPublishedProjects();
  return (
    <div className="bg-brand-soft">
      <section className="container-page py-16 sm:py-20">
        <SectionHead
          as="h1"
          kicker="Yapılan işler"
          title="Projelerimiz"
          text="Tamamlanan işlerden gerçek fotoğraflar, önce/sonra görselleri ve uygulama bilgileri."
        />
        <ProjectsGrid projects={projects} />

        <div className="mt-12 flex flex-col gap-4 rounded-lg bg-brand-navy p-7 text-white shadow-red sm:flex-row sm:items-center sm:justify-between sm:p-9">
          <div>
            <h2 className="type-wide text-xl font-bold sm:text-2xl">Sizin projeniz de bu listede olsun.</h2>
            <p className="mt-1 text-white/75">Keşif ve teklif için bize ulaşın.</p>
          </div>
          <Link href="/iletisim" className="btn-gold shrink-0 px-6 py-3.5">Teklif al</Link>
        </div>
      </section>
    </div>
  );
}
