import { NextResponse } from "next/server";
import { backupThenWriteJson, isOneDriveConfigured, readJsonFromOneDrive } from "@/lib/onedrive";
import { clientIp, rateLimit } from "@/lib/rate-limit";
import { getProductsFresh } from "@/lib/products-server";
import { ORDERS_FILE, type OrdersFile, type StoredOrder } from "@/lib/checkout";
import { checkoutConfig } from "@/lib/brand";
import { formatPrice } from "@/lib/utils";
import { WHATSAPP_NUMBER } from "@/lib/whatsapp";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const clean = (v: unknown, max: number) =>
  String(v ?? "").replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, "").trim().slice(0, max);
const round2 = (n: number) => Math.round(n * 100) / 100;
const bad = (error: string, status = 400) => NextResponse.json({ error }, { status });

// Aynı anda gelen siparişlerin birbirini ezmemesi için sunucu örneği içinde sıraya al
let queue: Promise<unknown> = Promise.resolve();
function serialize<T>(fn: () => Promise<T>): Promise<T> {
  const run = queue.then(fn, fn);
  queue = run.catch(() => undefined);
  return run;
}

/**
 * Sepeti SUNUCUDA yeniden hesaplar: fiyat, KDV, minimum sipariş ve stok katalogdan gelir;
 * istemciden yalnızca ürün kodu ve adet alınır.
 */
export async function POST(request: Request) {
  if (!rateLimit(`order:${clientIp(request)}`, 6, 10 * 60 * 1000)) {
    return bad("Çok fazla sipariş denemesi. Lütfen biraz sonra tekrar deneyin.", 429);
  }

  let body: Record<string, unknown>;
  try {
    body = await request.json();
  } catch {
    return bad("Geçersiz istek.");
  }

  // Bal tuzağı
  if (clean(body.website, 50)) return NextResponse.json({ ok: true, fake: true });

  const c = (body.customer ?? {}) as Record<string, unknown>;
  const customer = {
    fullName: clean(c.fullName, 120),
    phone: clean(c.phone, 40),
    email: clean(c.email, 160),
    city: clean(c.city, 80),
    address: clean(c.address, 500),
    note: clean(c.note, 500),
  };
  if (!customer.fullName || !customer.city || !customer.address) {
    return bad("Ad soyad, şehir ve adres zorunludur.");
  }
  if (customer.phone.replace(/\D/g, "").length < 10) {
    return bad("Geçerli bir telefon numarası girin.");
  }
  if (customer.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(customer.email)) {
    return bad("E-posta adresi geçersiz.");
  }

  const rawItems = Array.isArray(body.items) ? body.items.slice(0, 60) : [];
  if (!rawItems.length) return bad("Sepet boş.");

  const products = await getProductsFresh();
  const lines: StoredOrder["items"] = [];
  let subtotal = 0;
  let vat = 0;
  const merged = new Map<string, number>();
  for (const r of rawItems) {
    const it = r as Record<string, unknown>;
    const key = clean(it.productId, 120);
    const qty = Math.floor(Number(it.quantity));
    if (!key || !Number.isFinite(qty) || qty < 1 || qty > 100000) return bad("Sepetteki bir kalem geçersiz.");
    merged.set(key, (merged.get(key) || 0) + qty);
  }

  for (const [key, quantity] of merged) {
    const [pid, vid] = key.split("__");
    const p = products.find((x) => x.id === pid);
    if (!p || p.kind === "project" || p.quoteOnly || !(p.price > 0)) {
      return bad("Sepetinizdeki bir ürün artık satışta değil. Lütfen sepeti yenileyin.", 409);
    }
    const v = vid ? p.variants?.find((x) => x.id === vid) : undefined;
    if (vid && !v) return bad(`“${p.name}” için seçilen seçenek artık yok. Lütfen sepeti yenileyin.`, 409);
    if (!vid && p.variants?.length) return bad(`“${p.name}” için seçenek belirtilmeli.`, 409);

    const stock = v?.stock !== undefined ? v.stock : p.stock;
    if (!p.inStock || stock === 0) return bad(`“${p.name}” şu an stokta yok.`, 409);
    const min = Math.max(1, p.minOrder || 1);
    if (quantity < min) return bad(`“${p.name}” için minimum sipariş ${min} adettir.`, 409);
    if (stock !== undefined && quantity > stock) {
      return bad(`“${p.name}” için en fazla ${stock} adet sipariş verilebilir.`, 409);
    }

    const price = v?.price ?? p.price;
    const rate = (p.vatRate ?? checkoutConfig.vatRate * 100) / 100;
    const gross = price * quantity;
    const net = p.vatIncluded ? gross / (1 + rate) : gross;
    const lineVat = p.vatIncluded ? gross - net : net * rate;
    subtotal += net;
    vat += lineVat;
    lines.push({
      productId: key,
      name: v ? `${p.name} — ${v.label}` : p.name,
      code: v?.code || p.code || undefined,
      unit: p.unit || undefined,
      price,
      quantity,
    });
  }

  const totals = {
    subtotal: round2(subtotal),
    shipping: 0,
    vat: round2(vat),
    total: round2(subtotal + vat),
  };

  if (!isOneDriveConfigured()) {
    return bad("Sipariş kaydı şu an yapılamıyor. Lütfen WhatsApp veya telefonla ulaşın.", 503);
  }

  let order: StoredOrder;
  try {
    order = await serialize(async () => {
      const data = await readJsonFromOneDrive<OrdersFile>(ORDERS_FILE);
      const existing = Array.isArray(data?.orders) ? data!.orders : [];
      const ids = new Set(existing.map((o) => o.id));
      const d = new Date();
      const stamp = `${String(d.getFullYear()).slice(2)}${String(d.getMonth() + 1).padStart(2, "0")}${String(d.getDate()).padStart(2, "0")}`;
      let id = "";
      do {
        id = `DNZ-${stamp}-${Math.floor(1000 + Math.random() * 9000)}`;
      } while (ids.has(id));
      const o: StoredOrder = {
        id,
        createdAt: d.toISOString(),
        customer,
        items: lines,
        totals,
        status: "yeni",
      };
      await backupThenWriteJson(ORDERS_FILE, {
        orders: [o, ...existing].slice(0, 3000),
        updatedAt: d.toISOString(),
      } satisfies OrdersFile);
      return o;
    });
  } catch (err) {
    console.error("sipariş kayıt hatası:", err instanceof Error ? err.message : err);
    return bad("Sipariş kaydedilemedi. Lütfen WhatsApp veya telefonla ulaşın.", 500);
  }

  const text = [
    `Merhaba, sipariş vermek istiyorum. Sipariş No: ${order.id}`,
    "",
    ...order.items.map(
      (i) =>
        `- ${i.name}${i.code ? ` (${i.code})` : ""} × ${i.quantity}${i.unit ? ` ${i.unit}` : ""} = ${formatPrice(i.price * i.quantity)}`
    ),
    "",
    `Ara toplam: ${formatPrice(totals.subtotal)}`,
    `KDV: ${formatPrice(totals.vat)}`,
    `Toplam: ${formatPrice(totals.total)} (kargo alıcıya aittir)`,
    "",
    `Ad soyad: ${customer.fullName}`,
    `Telefon: ${customer.phone}`,
    customer.email ? `E-posta: ${customer.email}` : null,
    `Teslimat: ${customer.address}, ${customer.city}`,
    customer.note ? `Not: ${customer.note}` : null,
  ]
    .filter((x): x is string => x !== null)
    .join("\n");

  return NextResponse.json({
    ok: true,
    order,
    whatsappUrl: `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(text)}`,
  });
}
