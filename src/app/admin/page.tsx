"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { AlertTriangle, Calculator, Images, Inbox, Package, Plus, ShoppingBag } from "lucide-react";
import { useImalat } from "@/lib/imalat/context";
import { ORDER_STATUS_LABEL, type OrderStatus } from "@/lib/checkout";
import { formatPrice } from "@/lib/utils";

type Overview = {
  configured: boolean;
  products?: { total: number; draft: number; outOfStock: number; noImage: number; saved: boolean };
  projects?: { total: number; published: number; saved: boolean };
  orders?: {
    total: number;
    new: number;
    week: number;
    recent: { id: string; createdAt: string; name: string; total: number; status: OrderStatus }[];
  };
  quotes?: { total: number; new: number };
};

export default function AdminHomePage() {
  const { systems } = useImalat();
  const [data, setData] = useState<Overview | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    fetch("/api/admin/overview", { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : Promise.reject()))
      .then(setData)
      .catch(() => setFailed(true));
  }, []);

  const alerts: string[] = [];
  if (data?.configured) {
    if (data.orders && data.orders.new > 0) alerts.push(`${data.orders.new} yeni sipariş yanıt bekliyor.`);
    if (data.quotes && data.quotes.new > 0) alerts.push(`${data.quotes.new} yeni teklif talebi var.`);
    if (data.products && !data.products.saved) alerts.push("Ürünler henüz kaydedilmemiş; sitede örnek ürünler görünüyor. Gerçek ürünlerinizi ekleyin.");
    if (data.projects && !data.projects.saved) alerts.push("Gerçek proje kaydı yok; sitede örnek projeler görünüyor. Admin → Projeler'den gerçek fotoğraflı proje ekleyin.");
    if (data.products && data.products.noImage > 0) alerts.push(`${data.products.noImage} ürünün görseli yok.`);
    if (data.products && data.products.outOfStock > 0) alerts.push(`${data.products.outOfStock} ürün stokta yok.`);
  }

  return (
    <div>
      <h1 className="font-display text-3xl text-brand-bone">Özet</h1>
      <p className="mt-2 text-sm text-brand-mist">Sitenizin gerçek kayıtlarından anlık durum.</p>

      {failed && <p className="mt-6 text-sm text-red-400">Özet verisi okunamadı.</p>}
      {data && !data.configured && (
        <p className="mt-6 text-sm text-amber-700">OneDrive bağlı değil; sayılar gösterilemiyor.</p>
      )}

      {alerts.length > 0 && (
        <ul className="mt-6 space-y-2">
          {alerts.map((a) => (
            <li key={a} className="flex items-start gap-2 rounded border border-amber-200 bg-amber-50 p-3 text-sm text-amber-900">
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
              {a}
            </li>
          ))}
        </ul>
      )}

      <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
        <Stat label="Ürün" value={data?.products?.total} sub={data?.products?.draft ? `${data.products.draft} taslak` : undefined} icon={Package} href="/admin/urunler" />
        <Stat label="Proje" value={data?.projects?.total} sub={data?.projects ? `${data.projects.published} yayında` : undefined} icon={Images} href="/admin/projeler" />
        <Stat label="Sipariş" value={data?.orders?.total} sub={data?.orders ? `${data.orders.new} yeni · son 7 gün ${data.orders.week}` : undefined} icon={ShoppingBag} href="/admin/siparisler" />
        <Stat label="Teklif talebi" value={data?.quotes?.total} sub={data?.quotes ? `${data.quotes.new} yeni` : undefined} icon={Inbox} href="/admin/teklifler" />
        <Stat label="İmalat sistemi" value={systems.length} icon={Calculator} href="/admin/hesaplamalar" />
      </div>

      {data?.orders && data.orders.recent.length > 0 && (
        <section className="mt-10">
          <h2 className="text-xs font-semibold uppercase tracking-[0.2em] text-brand-gold">Son siparişler</h2>
          <ul className="mt-3 divide-y divide-black/5 border border-black/5 bg-brand-anthracite/50 text-sm">
            {data.orders.recent.map((o) => (
              <li key={o.id} className="flex flex-wrap items-center justify-between gap-2 px-4 py-3">
                <span>
                  <span className="font-medium text-brand-bone">{o.id}</span>
                  <span className="ml-2 text-brand-mist">{o.name}</span>
                </span>
                <span className="text-brand-mist">
                  {ORDER_STATUS_LABEL[o.status]} · <span className="font-semibold text-brand-gold">{formatPrice(o.total)}</span>
                </span>
              </li>
            ))}
          </ul>
        </section>
      )}

      <div className="mt-10 flex flex-wrap gap-3">
        <Link href="/admin/urunler/yeni" className="btn-primary">
          <Plus className="h-4 w-4" />
          Yeni Ürün
        </Link>
        <Link href="/admin/projeler/yeni" className="btn-secondary">
          <Plus className="h-4 w-4" />
          Yeni Proje
        </Link>
        <Link href="/admin/yedekler" className="btn-ghost">
          Yedekler
        </Link>
      </div>
    </div>
  );
}

function Stat({
  label,
  value,
  sub,
  icon: Icon,
  href,
}: {
  label: string;
  value?: number;
  sub?: string;
  icon: typeof Package;
  href: string;
}) {
  return (
    <Link href={href} className="border border-black/5 bg-brand-anthracite p-5 transition hover:border-brand-gold/30">
      <div className="flex items-center justify-between">
        <p className="text-xs uppercase tracking-wider text-brand-mist">{label}</p>
        <Icon className="h-4 w-4 text-brand-gold" />
      </div>
      <p className="mt-3 font-display text-2xl text-brand-bone">{value ?? "—"}</p>
      {sub && <p className="mt-1 text-xs text-brand-mist">{sub}</p>}
    </Link>
  );
}
