import { unstable_cache } from "next/cache";
import { projects as seedProjects } from "@/lib/data/projects";
import { isOneDriveConfigured, readJsonFromOneDrive } from "@/lib/onedrive";
import {
  PROJECTS_FILE,
  legacyProductToProject,
  normalizeProject,
  type ProjectsFile,
} from "@/lib/projects";
import { getProducts } from "@/lib/products-server";
import type { Project } from "@/lib/types";

/**
 * Tüm projeler (yayında olmayanlar dahil).
 * 1) OneDrive projects.json varsa kaynak odur.
 * 2) Yoksa eski "imalat" ürün kayıtları projeye çevrilir (veri kaybı olmaz).
 * 3) O da yoksa örnek (demo) projeler.
 */
async function loadAllProjects(): Promise<Project[]> {
  try {
    if (isOneDriveConfigured()) {
      const data = await readJsonFromOneDrive<ProjectsFile>(PROJECTS_FILE);
      if (data && Array.isArray(data.projects)) {
        return data.projects
          .map(normalizeProject)
          .filter((p): p is Project => Boolean(p));
      }
      const legacy = (await getProducts()).filter(
        (p) => p.kind === "project" && !p.demo
      );
      if (legacy.length) return legacy.map(legacyProductToProject);
    }
  } catch {
    /* örnek veriye düş */
  }
  return seedProjects;
}

/** Ziyaretçi sayfaları için 60 sn önbellekli okuma (kayıtta etiketle yenilenir) */
const loadAllProjectsCached = unstable_cache(loadAllProjects, ["projects-all-v1"], {
  revalidate: 60,
  tags: ["projects"],
});

/** Yönetici: her zaman taze veri */
export async function getAllProjectsFresh(): Promise<Project[]> {
  return loadAllProjects();
}

export async function getAllProjects(): Promise<Project[]> {
  return loadAllProjectsCached();
}

function byDateDesc(a: Project, b: Project): number {
  return (b.publishedAt || "").localeCompare(a.publishedAt || "");
}

export async function getPublishedProjects(): Promise<Project[]> {
  const all = await getAllProjects();
  const now = Date.now();
  return all
    .filter((p) => p.published && (!p.publishedAt || new Date(p.publishedAt).getTime() <= now + 86400000))
    .sort(byDateDesc);
}

export async function getProjectBySlug(slug: string): Promise<Project | undefined> {
  return (await getPublishedProjects()).find((p) => p.slug === slug);
}
