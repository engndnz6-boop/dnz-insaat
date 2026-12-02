import type { MetadataRoute } from "next";
import { getRootCategories } from "@/lib/categories-server";
import { brand } from "@/lib/brand";
import { regions } from "@/lib/regions";
import { getProducts } from "@/lib/products-server";
import { getPublishedProjects } from "@/lib/projects-server";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = brand.url;
  const now = new Date();

  const staticPages: MetadataRoute.Sitemap = [
    { url: base, lastModified: now, changeFrequency: "weekly", priority: 1 },
    {
      url: `${base}/kurumsal-satis`,
      lastModified: now,
      changeFrequency: "monthly",
      priority: 0.95,
    },
    {
      url: `${base}/katalog`,
      lastModified: now,
      changeFrequency: "weekly",
      priority: 0.95,
    },
    {
      url: `${base}/imalat-sistemleri`,
      lastModified: now,
      changeFrequency: "monthly",
      priority: 0.9,
    },
    {
      url: `${base}/kataloglar`,
      lastModified: now,
      changeFrequency: "monthly",
      priority: 0.8,
    },
    {
      url: `${base}/hizmetlerimiz`,
      lastModified: now,
      changeFrequency: "monthly",
      priority: 0.9,
    },
    {
      url: `${base}/projelerimiz`,
      lastModified: now,
      changeFrequency: "weekly",
      priority: 0.85,
    },
    {
      url: `${base}/hakkimizda`,
      lastModified: now,
      changeFrequency: "yearly",
      priority: 0.7,
    },
    {
      url: `${base}/iletisim`,
      lastModified: now,
      changeFrequency: "monthly",
      priority: 0.85,
    },
  ];

  const regionPages = regions.map((r) => ({
    url: `${base}/bolge/${r.slug}`,
    lastModified: now,
    changeFrequency: "monthly" as const,
    priority: 0.7,
  }));

  const categories = (await getRootCategories()).map((c) => ({
    url: `${base}/kategori/${c.slug}`,
    lastModified: now,
    changeFrequency: "weekly" as const,
    priority: 0.88,
  }));

  const products = await getProducts();
  const projectPages = (await getPublishedProjects())
    .filter((p) => !p.demo)
    .map((p) => ({
      url: `${base}/proje/${p.slug}`,
      lastModified: new Date(p.publishedAt || now),
      changeFrequency: "monthly" as const,
      priority: 0.75,
    }));
  const productPages = products.map((p) => ({
    url: `${base}/urun/${p.slug}`,
    lastModified: now,
    changeFrequency: "weekly" as const,
    priority: p.kind === "project" ? 0.75 : 0.82,
  }));

  return [...staticPages, ...regionPages, ...categories, ...productPages, ...projectPages];
}
