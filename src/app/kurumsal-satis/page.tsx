import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowRight,
  Calculator,
  CheckCircle2,
  FileText,
  HardHat,
  MessageCircle,
  Phone,
  Ruler,
  Truck,
} from "lucide-react";
import { brand } from "@/lib/brand";
import { buildWhatsAppUrl, quoteInquiryMessage } from "@/lib/whatsapp";
import { CategoryShowcase } from "@/components/home/CategoryShowcase";
import { FeaturedProducts } from "@/components/home/FeaturedProducts";
import { SectionHead } from "@/components/home/SectionHead";
import { QuoteForm } from "@/components/contact/QuoteForm";

export const metadata: Metadata = {
  title: "Kurumsal Satış: Toplu Alçıpan, Profil ve Asma Tavan Tedariği Ankara",
  description:
    "Müteahhit, usta ve kurumlara alçıpan, galvaniz profil, kutu profil, clip-in, karolam, taşyünü ve vinil asma tavan malzemelerinde toplu fiyat teklifi. DNZ İnşaat Malzemeleri, Gölbaşı / Ankara.",
  alternates: { canonical: "/kurumsal-satis" },
};

const audiences = [
  { title: "Müteahhit ve yapı firmaları", text: "Şantiye ihtiyacını tek listede toplayın, proje bazlı fiyat alın." },
  { title: "Usta ve taşeronlar", text: "Düzenli malzeme alımında hızlı teklif ve sistem bazlı metraj desteği." },
  { title: "Mimar ve dekoratörler", text: "Asma tavan, bölme duvar ve ışık bandı sistemlerinde malzeme seçimi." },
  { title: "Okul, ofis ve kurumlar", text: "Tadilat ve yenileme işlerinde malzeme ile uygulamayı birlikte planlayın." },
];

const advantages = [
  { icon: FileText, title: "Proje bazlı toplu fiyat", text: "Miktara ve projeye göre yazılı fiyat teklifi hazırlarız." },
  { icon: Ruler, title: "Metraj desteği", text: "Alanınızı söyleyin, sisteme göre malzeme listesini çıkaralım." },
  { icon: Truck, title: "Sevkiyat organizasyonu", text: "Malzemenin şantiyeye ulaşması için planlama yapılır." },
  { icon: HardHat, title: "İsterseniz uygulama da", text: "Malzemeyle birlikte uygulama ekibi de talep edebilirsiniz." },
];

const orderSteps = [
  "Malzeme listenizi ya da proje bilginizi gönderin (WhatsApp, telefon veya form).",
  "Metrajı kontrol edip net fiyat teklifini hazırlarız.",
  "Onayınızla malzemeyi hazırlar, sevkiyatı planlarız.",
  "Dilerseniz uygulamayı ekibimiz üstlenir ve işi teslim eder.",
];

export default function KurumsalSatisPage() {
  return (
    <>
      <section className="bg-gradient-to-b from-[#E8F4F3] to-[#DCEEEE] py-16 sm:py-24">
        <div className="container-page">
          <p className="text-xs font-semibold uppercase tracking-[0.24em] text-brand-gold">
            Kurumsal satış · B2B
          </p>
          <h1 className="type-wide mt-4 max-w-3xl text-[2.1rem] font-bold leading-[1.08] tracking-[-0.02em] text-brand-navy sm:text-5xl">
            Toplu malzeme tedarikinde güvenilir, hızlı ve net çözüm ortağı.
          </h1>
          <p className="mt-5 max-w-2xl text-base leading-relaxed text-brand-bone/80 sm:text-lg">
            Alçıpan, galvaniz ve kutu profil, ABS / UMS, clip-in, karolam, taşyünü ve
            vinil asma tavan, ışık bandı. Projenize göre toplu fiyat teklifi alın.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <a href="#teklif" className="btn-gold px-6 py-3.5">
              Toplu teklif iste
              <ArrowRight className="h-4 w-4" />
            </a>
            <a
              href={buildWhatsAppUrl(quoteInquiryMessage())}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-light px-6 py-3.5"
            >
              <MessageCircle className="h-4 w-4" />
              WhatsApp’tan yaz
            </a>
            <a href={`tel:${brand.phoneTel}`} className="btn-light px-6 py-3.5">
              <Phone className="h-4 w-4" />
              {brand.phone}
            </a>
          </div>
        </div>
      </section>

      <section className="bg-white py-20 sm:py-24">
        <div className="container-page">
          <SectionHead kicker="Kimler için" title="Düzenli ve toplu alım yapan herkes için." />
          <ul className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {audiences.map((a) => (
              <li key={a.title} className="rounded-lg border border-black/5 bg-brand-soft p-6">
                <h3 className="font-bold text-brand-navy">{a.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-brand-mist">{a.text}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="bg-brand-ink py-20 sm:py-24">
        <div className="container-page">
          <SectionHead
            kicker="Ürün grupları"
            title="Sistemi tamamlayan tüm malzemeler."
            text="Her grupta ürün, ebat ve fiyat bilgisi kataloğumuzda; toplu alımda fiyat teklifi alın."
            action={
              <Link href="/katalog" className="btn-navy px-5 py-3">
                Ürün kataloğu
                <ArrowRight className="h-4 w-4" />
              </Link>
            }
          />
          <div className="mt-10">
            <CategoryShowcase />
          </div>
        </div>
      </section>

      <section className="bg-brand-paper py-20 sm:py-24">
        <div className="container-page">
          <SectionHead kicker="Neden DNZ" title="Tedarikte beklediğiniz her şey, tek muhatapla." />
          <ul className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {advantages.map((a) => (
              <li key={a.title} className="rounded-lg border border-black/5 bg-white p-6 shadow-red">
                <a.icon className="h-7 w-7 text-brand-gold" aria-hidden />
                <h3 className="mt-4 font-bold text-brand-navy">{a.title}</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-brand-mist">{a.text}</p>
              </li>
            ))}
          </ul>

          <Link
            href="/imalat-sistemleri"
            className="mt-6 flex flex-wrap items-center justify-between gap-4 rounded-lg border border-brand-gold/30 bg-white/70 px-6 py-4 text-sm transition hover:border-brand-gold"
          >
            <span className="flex items-center gap-3">
              <Calculator className="h-5 w-5 text-brand-gold" />
              <span>
                <strong className="text-brand-navy">Alanınızı girin, malzeme listesini görün.</strong>{" "}
                <span className="text-brand-mist">Alçıpan, clip-in, karolam ve bölme duvar için metraj.</span>
              </span>
            </span>
            <span className="inline-flex items-center gap-1 font-bold text-brand-navy">
              İmalat sistemleri <ArrowRight className="h-4 w-4" />
            </span>
          </Link>
        </div>
      </section>

      <FeaturedProducts />

      <section className="bg-white py-20 sm:py-24">
        <div className="container-page grid gap-10 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-16">
          <div>
            <SectionHead kicker="Toplu sipariş" title="Teklif isteyin, süreç net ilerlesin." />
          </div>
          <ol className="space-y-4">
            {orderSteps.map((s, i) => (
              <li key={s} className="flex gap-4 rounded-lg border border-black/5 bg-brand-soft p-5">
                <span className="type-wide text-2xl font-bold text-brand-gold">
                  {String(i + 1).padStart(2, "0")}
                </span>
                <span className="flex items-start gap-2 text-brand-bone/85">
                  <CheckCircle2 className="mt-1 h-4 w-4 shrink-0 text-brand-navy" aria-hidden />
                  {s}
                </span>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section id="teklif" className="scroll-mt-24 bg-brand-soft py-20 sm:py-24">
        <div className="container-page grid gap-10 lg:grid-cols-[minmax(0,4fr)_minmax(0,7fr)] lg:gap-16">
          <div>
            <p className="text-sm font-semibold text-brand-gold">Toplu fiyat teklifi</p>
            <h2 className="home-heading mt-3">Projenizi ve ihtiyacınızı yazın.</h2>
            <p className="mt-4 max-w-md text-base leading-relaxed text-brand-mist">
              Metrajı, malzeme listesini ve teslim yerini yazın; size özel fiyat
              teklifi hazırlayalım.
            </p>
          </div>
          <QuoteForm compact />
        </div>
      </section>
    </>
  );
}
