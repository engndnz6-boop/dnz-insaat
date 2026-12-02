import type { Product, Project } from "@/lib/types";
import { slugify } from "@/lib/utils";

/** OneDrive dosyası: DNZ-Site/projects.json */
export const PROJECTS_FILE = "projects.json";
export type ProjectsFile = { projects: Project[]; updatedAt?: string };

export const PROJECT_CATEGORIES = [
  "Alçıpan asma tavan",
  "Alçıpan bölme duvar",
  "Işık bandı",
  "Clip-in asma tavan",
  "Karolam asma tavan",
  "Taşyünü asma tavan",
  "Metal asma tavan",
  "Giydirme duvar",
  "Çelik konstrüksiyon",
  "Tadilat",
  "Anahtar teslim uygulama",
];

export const PROJECT_STATUSES = ["Tamamlandı", "Devam ediyor", "Planlandı"];

const str = (v: unknown, max = 4000): string => String(v ?? "").trim().slice(0, max);
const urlList = (v: unknown, max = 40): string[] =>
  Array.isArray(v)
    ? v.map((x) => str(x, 2000)).filter(Boolean).slice(0, max)
    : [];

/** Gelen (güvenilmeyen) veriyi temiz bir Project'e çevirir */
export function normalizeProject(raw: unknown): Project | null {
  if (!raw || typeof raw !== "object") return null;
  const r = raw as Record<string, unknown>;
  const title = str(r.title, 160);
  if (!title) return null;
  const id = str(r.id, 60) || `proj-${Date.now().toString(36)}`;
  const slug = slugify(str(r.slug, 160) || title) || id;
  const area = Number(r.areaM2);
  const after = urlList(r.after);
  const gallery = urlList(r.gallery);
  const before = urlList(r.before);
  const cover = str(r.cover, 2000) || after[0] || gallery[0] || before[0] || "";
  return {
    id,
    slug,
    title,
    category: str(r.category, 120) || "Uygulama",
    city: str(r.city, 80) || "Ankara",
    district: str(r.district, 80),
    description: str(r.description),
    works: str(r.works) || undefined,
    materials: str(r.materials) || undefined,
    technical: str(r.technical) || undefined,
    areaM2: Number.isFinite(area) && area > 0 ? area : undefined,
    startDate: str(r.startDate, 20) || undefined,
    endDate: str(r.endDate, 20) || undefined,
    status: str(r.status, 40) || "Tamamlandı",
    client: str(r.client, 160) || undefined,
    showClient: r.showClient === true,
    cover,
    before,
    after,
    gallery,
    videoUrl: str(r.videoUrl, 2000) || undefined,
    seoTitle: str(r.seoTitle, 120) || undefined,
    seoDescription: str(r.seoDescription, 320) || undefined,
    publishedAt: str(r.publishedAt, 40) || new Date().toISOString(),
    published: r.published !== false,
    featured: r.featured === true,
    demo: r.demo === true ? true : undefined,
  };
}

/** Eski sistemde "imalat" olarak girilen ürün kayıtlarını yeni proje modeline taşır */
export function legacyProductToProject(p: Product): Project {
  const images = (p.images || []).filter(Boolean);
  const loc = (p.projectLocation || "Ankara").split("/").map((x) => x.trim());
  return {
    id: p.id,
    slug: p.slug,
    title: p.name,
    category: p.projectCategory || "Uygulama",
    city: loc[1] || loc[0] || "Ankara",
    district: loc[1] ? loc[0] : "",
    description: p.shortDescription || p.description || "",
    works: p.projectWorks || undefined,
    materials: p.projectMaterials || undefined,
    status: p.projectStatus || "Tamamlandı",
    cover: images[0] || "",
    before: [],
    after: images.slice(0, 1),
    gallery: images,
    videoUrl: p.videoUrl || undefined,
    publishedAt: new Date().toISOString(),
    published: true,
    featured: false,
    demo: p.demo,
  };
}

export function projectLocation(p: Project): string {
  return [p.district, p.city].filter(Boolean).join(" / ");
}

export function formatProjectDate(iso?: string): string {
  if (!iso) return "";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  return d.toLocaleDateString("tr-TR", { year: "numeric", month: "long" });
}

export function createEmptyProject(): Project {
  return {
    id: `proj-${Date.now().toString(36)}`,
    slug: "",
    title: "",
    category: PROJECT_CATEGORIES[0],
    city: "Ankara",
    district: "",
    description: "",
    status: "Tamamlandı",
    cover: "",
    before: [],
    after: [],
    gallery: [],
    publishedAt: new Date().toISOString(),
    published: true,
    featured: false,
  };
}
