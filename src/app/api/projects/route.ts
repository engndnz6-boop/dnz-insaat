import { NextResponse } from "next/server";
import { revalidatePath, revalidateTag } from "next/cache";
import { isAdminAuthenticated } from "@/lib/admin-guard";
import { isOneDriveConfigured, backupThenWriteJson } from "@/lib/onedrive";
import { PROJECTS_FILE, normalizeProject, type ProjectsFile } from "@/lib/projects";
import { getAllProjectsFresh, getPublishedProjects } from "@/lib/projects-server";
import type { Project } from "@/lib/types";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/** Ziyaretçiye yalnızca yayındaki projeler; yönetici tüm projeleri görür */
export async function GET() {
  const admin = await isAdminAuthenticated();
  const projects = admin ? await getAllProjectsFresh() : await getPublishedProjects();
  return NextResponse.json({ projects });
}

export async function PUT(request: Request) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Yetkisiz." }, { status: 401 });
  }
  if (!isOneDriveConfigured()) {
    return NextResponse.json({ error: "OneDrive yapılandırılmamış." }, { status: 503 });
  }

  let body: { projects?: unknown };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Geçersiz JSON." }, { status: 400 });
  }
  if (!Array.isArray(body.projects) || body.projects.length > 500) {
    return NextResponse.json({ error: "projects dizisi gerekli." }, { status: 400 });
  }

  const list: Project[] = [];
  const seen = new Set<string>();
  for (const raw of body.projects) {
    const p = normalizeProject(raw);
    if (!p) continue;
    // Aynı adres iki kez olmasın
    let slug = p.slug;
    let n = 2;
    while (seen.has(slug)) slug = `${p.slug}-${n++}`;
    seen.add(slug);
    list.push({ ...p, slug });
  }

  try {
    await backupThenWriteJson(PROJECTS_FILE, {
      projects: list,
      updatedAt: new Date().toISOString(),
    } satisfies ProjectsFile);
    revalidateTag("projects");
    revalidatePath("/");
    revalidatePath("/projelerimiz");
    revalidatePath("/proje/[slug]", "page");
    revalidatePath("/sitemap.xml");
    return NextResponse.json({ ok: true, projects: list });
  } catch (err) {
    console.error("projects kayıt hatası:", err instanceof Error ? err.message : err);
    return NextResponse.json({ error: "Kayıt yapılamadı." }, { status: 500 });
  }
}
