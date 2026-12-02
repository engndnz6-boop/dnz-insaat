import Link from "next/link";
import { ArrowRight, MessageCircle, Phone } from "lucide-react";
import { brand } from "@/lib/brand";
import { buildWhatsAppUrl, quoteInquiryMessage } from "@/lib/whatsapp";
import { CategoryShowcase } from "./CategoryShowcase";
import { SectionHead } from "./SectionHead";

/** Bölüm 01: Kurumsal Satış (B2B) vitrini */
export function B2BSection() {
  return (
    <section className="bg-brand-ink py-20 sm:py-24">
      <div className="container-page">
        <SectionHead
          no="01"
          kicker="Kurumsal satış"
          title="Şantiyenizin malzemesi tek adresten, toplu fiyatla."
          text="Alçıpan, profil ve asma tavan sistemlerinde projenize göre metraj çıkarır, toplu fiyat teklifi veririz."
          action={
            <Link href="/kurumsal-satis" className="btn-navy px-5 py-3">
              Kurumsal satış sayfası
              <ArrowRight className="h-4 w-4" />
            </Link>
          }
        />
        <div className="mt-10">
          <CategoryShowcase />
        </div>

        <div className="mt-8 flex flex-col gap-5 rounded-lg bg-brand-navy p-7 text-white shadow-red sm:flex-row sm:items-center sm:justify-between sm:p-9">
          <div>
            <h3 className="type-wide text-xl font-bold sm:text-2xl">Toplu alım mı planlıyorsunuz?</h3>
            <p className="mt-1 text-white/75">
              Malzeme listenizi gönderin, en kısa sürede dönüş yapalım.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link href="/kurumsal-satis#teklif" className="btn-gold px-6 py-3.5">
              Toplu teklif iste
            </Link>
            <a
              href={buildWhatsAppUrl(quoteInquiryMessage())}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-light px-5 py-3.5"
            >
              <MessageCircle className="h-4 w-4" />
              WhatsApp
            </a>
            <a href={`tel:${brand.phoneTel}`} className="btn-light px-5 py-3.5">
              <Phone className="h-4 w-4" />
              Ara
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
