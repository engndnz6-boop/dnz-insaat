import { NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/admin-guard";
import { backupThenWriteJson, isOneDriveConfigured, readJsonFromOneDrive } from "@/lib/onedrive";
import { ORDERS_FILE, ORDER_STATUSES, type OrderStatus, type OrdersFile } from "@/lib/checkout";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const unauthorized = () => NextResponse.json({ error: "Yetkisiz." }, { status: 401 });

export async function GET() {
  if (!(await isAdminAuthenticated())) return unauthorized();
  if (!isOneDriveConfigured()) return NextResponse.json({ orders: [], warning: "OneDrive yapılandırılmamış." });
  try {
    const data = await readJsonFromOneDrive<OrdersFile>(ORDERS_FILE);
    return NextResponse.json({ orders: data?.orders || [] });
  } catch (err) {
    console.error("sipariş okuma hatası:", err instanceof Error ? err.message : err);
    return NextResponse.json({ orders: [], warning: "Siparişler okunamadı." });
  }
}

/** Durum / not güncelle ya da sil */
export async function PATCH(request: Request) {
  if (!(await isAdminAuthenticated())) return unauthorized();
  if (!isOneDriveConfigured()) return NextResponse.json({ error: "OneDrive yapılandırılmamış." }, { status: 503 });

  let body: { id?: string; status?: string; adminNote?: string; delete?: boolean };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Geçersiz istek." }, { status: 400 });
  }
  if (!body.id) return NextResponse.json({ error: "id gerekli." }, { status: 400 });
  if (body.status && !ORDER_STATUSES.includes(body.status as OrderStatus)) {
    return NextResponse.json({ error: "Geçersiz durum." }, { status: 400 });
  }

  try {
    const data = await readJsonFromOneDrive<OrdersFile>(ORDERS_FILE);
    const orders = data?.orders || [];
    if (!orders.some((o) => o.id === body.id)) {
      return NextResponse.json({ error: "Sipariş bulunamadı." }, { status: 404 });
    }
    const next = body.delete
      ? orders.filter((o) => o.id !== body.id)
      : orders.map((o) =>
          o.id === body.id
            ? {
                ...o,
                status: (body.status as OrderStatus) || o.status,
                adminNote: body.adminNote !== undefined ? String(body.adminNote).slice(0, 1000) : o.adminNote,
              }
            : o
        );
    await backupThenWriteJson(ORDERS_FILE, { orders: next, updatedAt: new Date().toISOString() } satisfies OrdersFile);
    return NextResponse.json({ ok: true, orders: next });
  } catch (err) {
    console.error("sipariş güncelleme hatası:", err instanceof Error ? err.message : err);
    return NextResponse.json({ error: "Güncellenemedi." }, { status: 500 });
  }
}
