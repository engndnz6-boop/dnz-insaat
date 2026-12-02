import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { brand } from "@/lib/brand";
import { absoluteImageUrl, absoluteUrl, truncate } from "@/lib/seo";
import { projectLocation } from "@/lib/projects";
import { getProjectBySlug, getPublishedProjects } from "@/lib/projects-server";
import { ProjectDetail } from "@/components/projects/ProjectDetail";

export const revalidate = 60;

type Props = { params: Promise<{ slug: string }> };

export async function generateStaticParams() {
  return (await getPublishedProjects()).map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const project = await getProjectBySlug(slug);
  if (!project) return { title: "Proje bulunamadı" };
  const title = project.seoTitle || `${project.title} | ${project.category} ${projectLocation(project)}`;
  const description = truncate(
    project.seoDescription ||
      project.description ||
      `${project.title}: ${brand.name} tarafından ${projectLocation(project)} bölgesinde tamamlanan ${project.category.toLowerCase()} uygulaması.`
  );
  return {
    title,
    description,
    alternates: { canonical: `/proje/${project.slug}` },
    robots: project.demo ? { index: false, follow: true } : undefined,
    openGraph: {
      type: "article",
      title,
      description,
      url: absoluteUrl(`/proje/${project.slug}`),
      images: [{ url: absoluteImageUrl(project.cover) }],
    },
  };
}

export default async function ProjectPage({ params }: Props) {
  const { slug } = await params;
  const project = await getProjectBySlug(slug);
  if (!project) notFound();

  const all = await getPublishedProjects();
  const related = all.filter((p) => p.id !== project.id).slice(0, 3);

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Ana sayfa", item: brand.url },
          { "@type": "ListItem", position: 2, name: "Projelerimiz", item: absoluteUrl("/projelerimiz") },
          { "@type": "ListItem", position: 3, name: project.title, item: absoluteUrl(`/proje/${project.slug}`) },
        ],
      },
      ...(project.demo
        ? []
        : [
            {
              "@type": "CreativeWork",
              name: project.title,
              description: project.description,
              image: [project.cover, ...project.gallery].filter(Boolean).map(absoluteImageUrl),
              datePublished: project.publishedAt,
              locationCreated: { "@type": "Place", name: projectLocation(project) },
              creator: { "@id": `${brand.url}/#organization` },
            },
          ]),
    ],
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <ProjectDetail project={project} related={related} />
    </>
  );
}
