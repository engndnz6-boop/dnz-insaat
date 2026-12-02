"use client";

import { useCallback, useEffect, useState } from "react";
import { ORDER_STATUSES, ORDER_STATUS_LABEL, type OrderStatus, type StoredOrder } from "@/lib/checkout";
import { formatPrice } from "@/lib/utils";

const STATUS_STYLE: Record<OrderStatus, string> = {
  yeni: "bg-amber-100 text-amber-800",
  arandi: "bg-sky-100 text-sky-800",
  onaylandi: "bg-emerald-100 text-emerald-800",
  teslim: "bg-slate-200 text-slate-700",
  iptal: "bg-red-100 text-red-700",
};

export default function AdminOrdersPage() {
  const [orders, setOrders] = useState<StoredOrder[] | null>(null);
  const [filter, setFilter] = useState<OrderStatus | "hepsi">("hepsi");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState("");

  const load = useCallback(async () => {
    try {
      const res = await fetch("/api/admin/orders", { cache: "no-store" });
      const data = (await res.json()) as { orders?: StoredOrder[]; error?: string; warning?: string };
      if (!res.ok) throw new Error(data.error || "Siparişler okunamadı.");
      setOrders(data.orders || []);
      setError(data.warning || "");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Siparişler okunamadı.");
      setOrders([]);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const patch = async (id: string, payload: Record<string, unknown>) => {
    setBusy(id);
    setError("");
    try {
      const res = await fetch("/api/admin/orders", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, ...payload }),
      });
      const data = (await res.json()) as { orders?: StoredOrder[]; error?: string };
      if (!res.ok) throw new Error(data.error || "Güncellenemedi.");
      setOrders(data.orders || []);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Güncellenemedi.");
    } finally {
      setBusy("");
    }
  };

  const list = (orders || []).filter((o) => filter === "hepsi" || o.status === filter);
  const count = (s: OrderStatus) => (orders || []).filter((o) => o.status === s).length;

  return (
    <div>
      <h1 className="font-display text-3xl text-brand-bone">Siparişler</h1>
      <p className="mt-2 text-sm text-brand-mist">
        Sitedeki “Siparişi WhatsApp’tan gönder” ile gelen siparişler burada saklanır (fiyatlar sunucuda doğrulanmıştır).
      </p>

      {error && <p className="mt-4 text-sm text-red-400">{error}</p>}

      <div className="mt-6 flex flex-wrap gap-2">
        {(["hepsi", ...ORDER_STATUSES] as const).map((s) => (
          <button
            key={s}
            type="button"
            onClick={() => setFilter(s)}
            className={`rounded-full border px-3 py-1 text-xs font-semibold ${
              filter === s ? "border-brand-navy bg-brand-navy text-white" : "border-black/15 text-brand-mist"
            }`}
          >
            {s === "hepsi" ? `Tümü (${orders?.length ?? 0})` : `${ORDER_STATUS_LABEL[s]} (${count(s)})`}
          </button>
        ))}
      </div>

      {orders === null ? (
        <p className="mt-10 text-sm text-brand-mist">Yükleniyor…</p>
      ) : list.length === 0 ? (
        <div className="mt-10 border border-dashed border-black/10 p-12 text-center text-sm text-brand-mist">
          Bu görünümde sipariş yok.
        </div>
      ) : (
        <ul className="mt-8 space-y-4">
          {list.map((order) => (
            <li key={order.id} className="border border-black/5 bg-brand-anthracite/50 p-5">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <p className="font-medium text-brand-bone">{order.id}</p>
                  <p className="mt-1 text-xs text-brand-mist">
                    {new Date(order.createdAt).toLocaleString("tr-TR")} · {order.customer.fullName} ·{" "}
                    <a href={`tel:${order.customer.phone}`} className="underline">
                      {order.customer.phone}
                    </a>
                  </p>
                </div>
                <div className="text-right">
                  <p className="font-semibold text-brand-gold">{formatPrice(order.totals.total)}</p>
                  <span className={`mt-1 inline-block rounded px-2 py-0.5 text-[11px] font-bold ${STATUS_STYLE[order.status]}`}>
                    {ORDER_STATUS_LABEL[order.status]}
                  </span>
                </div>
              </div>
              <ul className="mt-4 space-y-1 border-t border-black/5 pt-3 text-sm text-brand-mist">
                {order.items.map((item) => (
                  <li key={item.productId}>
                    {item.name}
                    {item.code ? ` (${item.code})` : ""} × {item.quantity} — {formatPrice(item.price * item.quantity)}
                  </li>
                ))}
              </ul>
              <p className="mt-3 text-xs text-brand-mist">
                {order.customer.address}, {order.customer.city}
                {order.customer.email ? ` · ${order.customer.email}` : ""}
              </p>
              {order.customer.note && <p className="mt-1 text-xs text-brand-mist">Müşteri notu: {order.customer.note}</p>}
              <p className="mt-1 text-xs text-brand-mist">
                Ara toplam {formatPrice(order.totals.subtotal)} + KDV {formatPrice(order.totals.vat)}
              </p>

              <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-black/5 pt-3">
                <select
                  className="input-field w-auto py-1.5 text-xs"
                  value={order.status}
                  disabled={busy === order.id}
                  onChange={(e) => patch(order.id, { status: e.target.value })}
                  aria-label="Sipariş durumu"
                >
                  {ORDER_STATUSES.map((s) => (
                    <option key={s} value={s}>
                      {ORDER_STATUS_LABEL[s]}
                    </option>
                  ))}
                </select>
                <input
                  className="input-field min-w-[12rem] flex-1 py-1.5 text-xs"
                  placeholder="İç not (müşteri görmez) — Enter ile kaydet"
                  defaultValue={order.adminNote || ""}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") patch(order.id, { adminNote: (e.target as HTMLInputElement).value });
                  }}
                />
                <button
                  type="button"
                  className="text-xs text-red-400 underline"
                  onClick={() => {
                    if (confirm(`${order.id} silinsin mi?`)) patch(order.id, { delete: true });
                  }}
                >
                  Sil
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
