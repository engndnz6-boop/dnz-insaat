"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState, type FormEvent } from "react";
import { MessageCircle } from "lucide-react";
import { useCart } from "@/lib/cart-context";
import { formatPrice } from "@/lib/utils";
import { checkoutConfig } from "@/lib/brand";
import {
  calcOrderTotals,
  type CheckoutFormData,
  type StoredOrder,
} from "@/lib/checkout";

const initial: CheckoutFormData = {
  fullName: "",
  email: "",
  phone: "",
  city: "",
  address: "",
  note: "",
};

export default function OdemePage() {
  const router = useRouter();
  const { items, totalPrice, clearCart } = useCart();
  const [form, setForm] = useState<CheckoutFormData>(initial);
  const [honeypot, setHoneypot] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  const totals = useMemo(() => calcOrderTotals(items.map((i) => ({ price: i.product.price, quantity: i.quantity, vatIncluded: i.product.vatIncluded, vatRate: i.product.vatRate }))), [items]);

  if (items.length === 0) {
    return (
      <div className="container-page py-20 text-center">
        <h1 className="section-title">Sipariş</h1>
        <p className="section-subtitle mx-auto">Sepetiniz boş.</p>
        <Link href="/katalog" className="btn-primary mt-8">
          Kataloğa Git
        </Link>
      </div>
    );
  }

  const set = <K extends keyof CheckoutFormData>(key: K, value: CheckoutFormData[K]) =>
    setForm((f) => ({ ...f, [key]: value }));

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (submitting) return;
    setError("");
    setSubmitting(true);
    // Açılır pencere engelleyicisine takılmamak için pencereyi tıklama anında açıyoruz
    const popup = window.open("about:blank", "_blank");
    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customer: form,
          website: honeypot,
          items: items.map((i) => ({ productId: i.product.id, quantity: i.quantity })),
        }),
      });
      const data = (await res.json().catch(() => ({}))) as {
        error?: string;
        order?: StoredOrder;
        whatsappUrl?: string;
        fake?: boolean;
      };
      if (!res.ok || !data.order || !data.whatsappUrl) {
        popup?.close();
        setError(data.error || "Sipariş gönderilemedi. Lütfen tekrar deneyin.");
        return;
      }
      try {
        sessionStorage.setItem("dnz-last-order", JSON.stringify(data.order));
        sessionStorage.setItem("dnz-last-wa", data.whatsappUrl);
      } catch {
        /* ignore */
      }
      clearCart();
      if (popup) popup.location.href = data.whatsappUrl;
      router.push(`/odeme/basarili?order=${data.order.id}`);
    } catch {
      popup?.close();
      setError("Bağlantı hatası. Lütfen tekrar deneyin.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="container-page py-12 sm:py-16">
      <h1 className="section-title">Siparişi Tamamla</h1>
      <p className="section-subtitle">
        Bilgilerinizi girin; siparişiniz WhatsApp üzerinden bize iletilsin. Fiyat ve stok teyidiyle size dönüş yaparız, ödeme bu aşamada alınmaz.
      </p>

      <form
        onSubmit={onSubmit}
        className="mt-10 grid gap-10 lg:grid-cols-[1fr_340px]"
      >
        <div className="space-y-8">
          <section className="border border-black/5 bg-brand-anthracite/40 p-6">
            <h2 className="text-xs font-semibold uppercase tracking-[0.2em] text-brand-gold">
              Teslimat
            </h2>
            <div className="mt-5 grid gap-4 sm:grid-cols-2">
              <Field label="Ad Soyad *" id="fullName">
                <input
                  id="fullName"
                  required
                  className="input-field"
                  value={form.fullName}
                  onChange={(e) => set("fullName", e.target.value)}
                />
              </Field>
              <Field label="Telefon *" id="phone">
                <input
                  id="phone"
                  type="tel"
                  required
                  className="input-field"
                  value={form.phone}
                  onChange={(e) => set("phone", e.target.value)}
                />
              </Field>
              <Field label="E-posta (isteğe bağlı)" id="email">
                <input
                  id="email"
                  type="email"
                  className="input-field"
                  value={form.email}
                  onChange={(e) => set("email", e.target.value)}
                />
              </Field>
              <Field label="Şehir *" id="city">
                <input
                  id="city"
                  required
                  className="input-field"
                  value={form.city}
                  onChange={(e) => set("city", e.target.value)}
                />
              </Field>
              <div className="sm:col-span-2">
                <Field label="Adres *" id="address">
                  <textarea
                    id="address"
                    required
                    rows={3}
                    className="input-field resize-y"
                    value={form.address}
                    onChange={(e) => set("address", e.target.value)}
                  />
                </Field>
              </div>
              <div className="sm:col-span-2">
                <Field label="Sipariş notu" id="note">
                  <input
                    id="note"
                    className="input-field"
                    value={form.note}
                    onChange={(e) => set("note", e.target.value)}
                  />
                </Field>
              </div>
            </div>
          </section>
        </div>

        <aside className="h-fit border border-black/5 bg-brand-anthracite p-6 lg:sticky lg:top-28">
          <h2 className="text-xs font-semibold uppercase tracking-[0.2em] text-brand-gold">
            Sipariş Özeti
          </h2>
          <ul className="mt-4 space-y-2 border-b border-black/10 pb-4 text-sm">
            {items.map((i) => (
              <li key={i.product.id} className="flex justify-between gap-3">
                <span className="text-brand-mist">
                  {i.product.name} × {i.quantity}
                </span>
                <span className="shrink-0 text-brand-bone">
                  {formatPrice(i.product.price * i.quantity)}
                </span>
              </li>
            ))}
          </ul>
          <dl className="mt-4 space-y-2 text-sm">
            <div className="flex justify-between">
              <dt className="text-brand-mist">Ara toplam</dt>
              <dd>{formatPrice(totals.subtotal)}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-brand-mist">
                KDV (%{checkoutConfig.vatRate * 100})
              </dt>
              <dd>{formatPrice(totals.vat)}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-brand-mist">Kargo</dt>
              <dd>Alıcı öder</dd>
            </div>
            <div className="flex justify-between border-t border-black/10 pt-3 text-base font-semibold">
              <dt>Toplam</dt>
              <dd className="text-brand-gold">{formatPrice(totals.total)}</dd>
            </div>
          </dl>
          <input
            type="text"
            name="website"
            tabIndex={-1}
            autoComplete="off"
            aria-hidden="true"
            value={honeypot}
            onChange={(e) => setHoneypot(e.target.value)}
            className="absolute -left-[9999px] h-0 w-0 opacity-0"
          />
          {error && (
            <p role="alert" className="mt-4 rounded border border-red-200 bg-red-50 p-3 text-sm text-red-700">
              {error}{" "}
              <Link href="/sepet" className="font-semibold underline">
                Sepeti kontrol et
              </Link>
            </p>
          )}
          <button type="submit" disabled={submitting} className="btn-gold mt-6 w-full">
            <MessageCircle className="h-4 w-4" />
            {submitting ? "Gönderiliyor…" : "Siparişi WhatsApp’tan gönder"}
          </button>
          <p className="mt-3 text-xs leading-relaxed text-brand-mist">
            Fiyat ve stok gönderim anında sistemden yeniden hesaplanır; sipariş, telefonla teyit sonrası kesinleşir.
          </p>
          <Link href="/sepet" className="btn-ghost mt-2 w-full text-xs">
            Sepete Dön
          </Link>
        </aside>
      </form>
    </div>
  );
}

function Field({
  label,
  id,
  children,
}: {
  label: string;
  id: string;
  children: React.ReactNode;
}) {
  return (
    <div>
      <label htmlFor={id} className="label-field">
        {label}
      </label>
      {children}
    </div>
  );
}
