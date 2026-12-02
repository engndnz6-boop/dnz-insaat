"use client";

import Link from "next/link";
import { ArrowRight, Building2, Hammer, Phone } from "lucide-react";
import { useSiteSettings } from "@/lib/site-settings-context";
import { brand } from "@/lib/brand";

const doors = [
  {
    no: "01",
    href: "/kurumsal-satis",
    icon: Building2,
    title: "Kurumsal Satış",
    text: "Alçıpan, profil ve asma tavan sistemlerinde toplu tedarik, proje bazlı fiyat ve teknik destek.",
    cta: "Toplu teklif iste",
  },
  {
    no: "02",
    href: "/projelerimiz",
    icon: Hammer,
    title: "Yapılan İşler",
    text: "Tamamladığımız asma tavan, bölme duvar ve tadilat işlerinden gerçek fotoğraflar ve iş bilgileri.",
    cta: "İşlerimizi incele",
  },
];

export function Hero() {
  const { settings } = useSiteSettings();

  return (
    <section className="relative overflow-hidden bg-gradient-to-b from-[#E8F4F3] via-[#DCEEEE] to-[#CFE5E6]">
      {/* 60 cm modül ritmi: ince dikey çizgiler */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 opacity-[0.05]"
        style={{
          backgroundImage: "linear-gradient(to right, #0B2C5E 1px, transparent 1px)",
          backgroundSize: "120px 100%",
        }}
      />

      <div className="container-page relative pb-16 pt-14 sm:pt-20 lg:pb-24">
        <p className="text-xs font-semibold uppercase tracking-[0.24em] text-brand-gold">
          {settings.companyName.toLocaleUpperCase("tr")} · GÖLBAŞI / ANKARA
        </p>
        <h1 className="type-wide mt-5 max-w-4xl text-[2.2rem] font-bold leading-[1.05] tracking-[-0.02em] text-brand-navy sm:text-[3.2rem] lg:text-[3.9rem]">
          Yapı malzemesinde kurumsal tedarik,
          <span className="block text-brand-navy/55">uygulamada kanıtlanmış işçilik.</span>
        </h1>
        <p className="mt-6 max-w-2xl text-base leading-relaxed text-brand-bone/80 sm:text-lg">
          Müteahhit, usta ve kurumlara toplu malzeme tedariki. İsterseniz uygulamasını
          da ekibimiz üstlensin: malzemeden son dokunuşa tek muhatap.
        </p>

        <div className="mt-10 grid gap-4 md:grid-cols-2">
          {doors.map((d) => (
            <Link
              key={d.href}
              href={d.href}
              className="group relative flex flex-col justify-between overflow-hidden rounded-lg border border-black/5 bg-white p-7 shadow-red transition hover:-translate-y-0.5 sm:p-9"
            >
              <span className="absolute inset-x-0 top-0 h-1 bg-brand-gold" aria-hidden />
              <div className="flex items-start justify-between gap-6">
                <div className="flex h-12 w-12 items-center justify-center rounded-md bg-brand-navy text-white">
                  <d.icon className="h-6 w-6" aria-hidden />
                </div>
                <span className="type-wide text-4xl font-bold text-brand-navy/15">{d.no}</span>
              </div>
              <div className="mt-8">
                <h2 className="type-wide text-2xl font-bold text-brand-navy sm:text-[1.75rem]">
                  {d.title}
                </h2>
                <p className="mt-2 max-w-md leading-relaxed text-brand-mist">{d.text}</p>
              </div>
              <span className="mt-7 inline-flex items-center gap-2 text-sm font-bold text-brand-navy transition group-hover:text-brand-gold">
                {d.cta}
                <ArrowRight className="h-4 w-4 transition group-hover:translate-x-1" />
              </span>
            </Link>
          ))}
        </div>

        <div className="mt-8 flex flex-wrap items-center gap-x-8 gap-y-4">
          <Link href="/iletisim" className="btn-gold px-6 py-3.5">
            Teklif alın
            <ArrowRight className="h-4 w-4" />
          </Link>
          <a
            href={`tel:${brand.phoneTel}`}
            className="inline-flex items-center gap-3 text-brand-bone/80 transition hover:text-brand-navy"
          >
            <span className="flex h-9 w-9 shrink-0 items-center justify-center border border-brand-navy/20 text-brand-navy">
              <Phone className="h-4 w-4" />
            </span>
            <span className="text-sm">
              Projenizi birlikte planlayalım. Hemen arayın:{" "}
              <span className="whitespace-nowrap font-semibold tabular-nums text-brand-navy">
                {brand.phone}
              </span>
            </span>
          </a>
        </div>
      </div>
    </section>
  );
}
