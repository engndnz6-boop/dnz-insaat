import type { Project } from "@/lib/types";

export async function fetchAdminProjects(): Promise<Project[]> {
  const res = await fetch("/api/projects", { cache: "no-store" });
  if (!res.ok) throw new Error("Projeler okunamadı.");
  const data = (await res.json()) as { projects?: Project[] };
  return Array.isArray(data.projects) ? data.projects : [];
}

/** Tüm proje listesini kaydeder (sunucu doğrular ve temizler) */
export async function saveAdminProjects(projects: Project[]): Promise<Project[]> {
  const res = await fetch("/api/projects", {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ projects }),
  });
  const data = (await res.json().catch(() => ({}))) as { projects?: Project[]; error?: string };
  if (!res.ok) throw new Error(data.error || `Kayıt başarısız (HTTP ${res.status}).`);
  return data.projects || projects;
}
