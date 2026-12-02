import { NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/admin-guard";
import { isOneDriveConfigured, readJsonFromOneDrive } from "@/lib/onedrive";
import { ORDERS_FILE, type OrdersFile } from "@/lib/checkout";
import { QUOTES_FILE, type QuotesFile } from "@/lib/quotes";
import { PROJECTS_FILE, type ProjectsFile } from "@/lib/projects";
import type { Product } from "@/lib/types";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/** Özet ekranı: yalnızca gerçek kayıtlardan sayılar (örnek/demo veriler ayrı sayılır) */
export async function GET() {
  if (!(await isAdminAuthenticated())) return NextResponse.json({ error: "Yetkisiz." }, { status: 401 });
  if (!isOneDriveConfigured()) return NextResponse.json({ configured: false });

  const safe = async <T,>(f: string) => {
    try {
      return await readJsonFromOneDrive<T>(f);
    } catch {
      return null;
    }
  };
  const [prod, proj, ord, quo] = await Promise.all([
    safe<{ products?: Product[] }>("products.json"),
    safe<ProjectsFile>(PROJECTS_FILE),
    safe<OrdersFile>(ORDERS_FILE),
    safe<QuotesFile>(QUOTES_FILE),
  ]);

  const products = (prod?.products || []).filter((p) => p.kind !== "project");
  const projects = proj?.projects || [];
  const orders = ord?.orders || [];
  const quotes = quo?.quotes || [];
  const week = Date.now() - 7 * 86400000;

  return NextResponse.json({
    configured: true,
    products: {
      total: products.length,
      draft: products.filter((p) => p.published === false).length,
      outOfStock: products.filter((p) => !p.inStock || p.stock === 0).length,
      noImage: products.filter((p) => !p.images?.length).length,
      saved: Boolean(prod),
    },
    projects: {
      total: projects.length,
      published: projects.filter((p) => p.published).length,
      saved: Boolean(proj),
    },
    orders: {
      total: orders.length,
      new: orders.filter((o) => o.status === "yeni").length,
      week: orders.filter((o) => new Date(o.createdAt).getTime() > week).length,
      recent: orders.slice(0, 5).map((o) => ({
        id: o.id,
        createdAt: o.createdAt,
        name: o.customer.fullName,
        total: o.totals.total,
        status: o.status,
      })),
    },
    quotes: {
      total: quotes.length,
      new: quotes.filter((q) => q.status === "yeni").length,
    },
  });
}
