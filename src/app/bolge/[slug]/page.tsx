import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { MessageCircle, Phone } from "lucide-react";
import { brand } from "@/lib/brand";
import { regionBySlug, regions } from "@/lib/regions";
import { buildWhatsAppUrl } from "@/lib/whatsapp";
import { getRootCategories } from "@/lib/categories-server";

type Props = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return regions.map((r) => ({ slug: r.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const r = regionBySlug(slug);
  if (!r) return { title: "Sayfa bulunamadı" };
  return {
    title: `${r.name} Alçıpan, Profil ve Asma Tavan Malzemeleri`,
    description: `${r.full}: alçıpan, galvaniz profil, asma tavan ve yapı malzemeleri satışı, metraj desteği ve uygulama. DNZ İnşaat Malzemeleri.`,
    alternates: { canonical: `/bolge/${r.slug}` },
  };
}

export const revalidate = 3600;

export default async function RegionPage({ params }: Props) {
  const { slug } = await params;
  const r = regionBySlug(slug);
  if (!r) notFound();
  const categories = await getRootCategories();

  return (
    <div className="container-page py-12 sm:py-16">
      <p className="text-xs font-semibold uppercase tracking-[0.24em] text-brand-gold">Hizmet bölgesi</p>
      <h1 className="type-wide mt-3 max-w-3xl text-3xl font-bold leading-tight text-brand-navy sm:text-4xl">
        {r.name} alçıpan, profil ve asma tavan malzemeleri
      </h1>
      <p className="mt-5 max-w-2xl text-base leading-relaxed text-brand-bone/80">{r.intro}</p>
      <p className="mt-3 max-w-2xl text-base leading-relaxed text-brand-bone/80">{r.detail}</p>

      <div className="mt-8 flex flex-wrap gap-3">
        <a
          href={buildWhatsAppUrl(`Merhaba, ${r.full} için malzeme / fiyat bilgisi almak istiyorum.`)}
          target="_blank"
          rel="noopener noreferrer"
          className="btn-gold"
        >
          <MessageCircle className="h-4 w-4" />
          WhatsApp'tan yazın
        </a>
        <a href={`tel:${brand.phoneTel}`} className="btn-navy">
          <Phone className="h-4 w-4" />
          {brand.phone}
        </a>
      </div>

      <h2 className="mt-14 text-xl font-semibold text-brand-navy">Ürün grupları</h2>
      <ul className="mt-4 grid gap-2 sm:grid-cols-2">
        {categories.map((c) => (
          <li key={c.id}>
            <Link href={`/kategori/${c.slug}`} className="block rounded border border-black/10 bg-white px-4 py-3 text-sm font-medium text-brand-navy hover:border-brand-gold">
              {c.name}
            </Link>
          </li>
        ))}
      </ul>

      <h2 className="mt-14 text-xl font-semibold text-brand-navy">Mağaza</h2>
      <p className="mt-3 text-sm text-brand-bone/80">
        {brand.address}
        <br />
        {brand.hours}
      </p>
      <p className="mt-4 text-sm">
        <Link href="/kurumsal-satis" className="font-semibold text-brand-navy underline">
          Kurumsal / toplu satış
        </Link>
        {" · "}
        <Link href="/projelerimiz" className="font-semibold text-brand-navy underline">
          Yaptığımız işler
        </Link>
        {" · "}
        <Link href="/imalat-sistemleri" className="font-semibold text-brand-navy underline">
          Metraj hesaplama
        </Link>
      </p>
    </div>
  );
}
