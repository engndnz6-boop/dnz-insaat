import { NextResponse } from "next/server";
import { revalidatePath, revalidateTag } from "next/cache";
import { isAdminAuthenticated } from "@/lib/admin-guard";
import {
  isOneDriveConfigured,
  listOneDriveFolder,
  readJsonFromOneDrive,
  writeJsonToOneDrive,
} from "@/lib/onedrive";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/** Yedeklenen dosya adları → geri yüklenecek canlı dosya */
const TARGETS = [
  "products",
  "projects",
  "catalog",
  "imalat-sistemleri",
  "site-settings",
  "siparisler",
  "teklif-talepleri",
] as const;
const NAME_RE = /^([a-z-]+)-(pzr|pzt|sal|car|per|cum|cmt)-(\d{2})\.json$/;

function parseName(name: string): { base: string } | null {
  const m = NAME_RE.exec(name);
  if (!m || !(TARGETS as readonly string[]).includes(m[1])) return null;
  return { base: m[1] };
}

const unauthorized = () => NextResponse.json({ error: "Yetkisiz." }, { status: 401 });

export async function GET(request: Request) {
  if (!(await isAdminAuthenticated())) return unauthorized();
  if (!isOneDriveConfigured()) return NextResponse.json({ backups: [], warning: "OneDrive yapılandırılmamış." });

  const name = new URL(request.url).searchParams.get("name");
  try {
    if (name) {
      if (!parseName(name)) return NextResponse.json({ error: "Geçersiz yedek adı." }, { status: 400 });
      const data = await readJsonFromOneDrive<unknown>(`yedek/${name}`);
      if (!data) return NextResponse.json({ error: "Yedek bulunamadı." }, { status: 404 });
      return new NextResponse(JSON.stringify(data, null, 2), {
        headers: {
          "Content-Type": "application/json; charset=utf-8",
          "Content-Disposition": `attachment; filename="${name}"`,
        },
      });
    }
    const files = (await listOneDriveFolder("yedek"))
      .filter((f) => parseName(f.name))
      .sort((a, b) => b.modified.localeCompare(a.modified));
    return NextResponse.json({ backups: files });
  } catch (err) {
    console.error("yedek listeleme hatası:", err instanceof Error ? err.message : err);
    return NextResponse.json({ backups: [], warning: "Yedekler okunamadı." });
  }
}

/** Seçilen yedeği canlı dosyanın yerine yazar (öncesinde mevcut hâli ayrıca saklar) */
export async function POST(request: Request) {
  if (!(await isAdminAuthenticated())) return unauthorized();
  if (!isOneDriveConfigured()) return NextResponse.json({ error: "OneDrive yapılandırılmamış." }, { status: 503 });

  let body: { name?: string };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Geçersiz istek." }, { status: 400 });
  }
  const parsed = body.name ? parseName(body.name) : null;
  if (!parsed) return NextResponse.json({ error: "Geçersiz yedek adı." }, { status: 400 });

  try {
    const backup = await readJsonFromOneDrive<Record<string, unknown>>(`yedek/${body.name}`);
    if (!backup || typeof backup !== "object") {
      return NextResponse.json({ error: "Yedek bulunamadı ya da bozuk." }, { status: 404 });
    }
    const live = `${parsed.base}.json`;
    const current = await readJsonFromOneDrive<unknown>(live);
    if (current) await writeJsonToOneDrive(`yedek/geri-yukleme-oncesi-${parsed.base}.json`, current);
    await writeJsonToOneDrive(live, { ...backup, updatedAt: new Date().toISOString() });

    revalidateTag("products");
    revalidateTag("projects");
    revalidateTag("catalog");
    revalidatePath("/", "layout");
    return NextResponse.json({ ok: true, restored: live });
  } catch (err) {
    console.error("geri yükleme hatası:", err instanceof Error ? err.message : err);
    return NextResponse.json({ error: "Geri yüklenemedi." }, { status: 500 });
  }
}
