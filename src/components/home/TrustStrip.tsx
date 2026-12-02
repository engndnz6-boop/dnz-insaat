import { FileText, HardHat, Truck, Users } from "lucide-react";

const items = [
  { icon: FileText, title: "Proje bazlı teklif", text: "Metraja göre toplu fiyat" },
  { icon: Users, title: "Teknik destek", text: "Sistem ve malzeme seçimi" },
  { icon: Truck, title: "Planlı sevkiyat", text: "Şantiyeye teslim organizasyonu" },
  { icon: HardHat, title: "Uygulama ekibi", text: "İsterseniz işçilik de bizden" },
];

/** Güven şeridi: rakam değil, doğrulanabilir hizmet özellikleri */
export function TrustStrip() {
  return (
    <section className="border-y border-brand-navy/10 bg-white">
      <div className="container-page grid grid-cols-2 gap-y-6 py-7 lg:grid-cols-4">
        {items.map((i) => (
          <div key={i.title} className="flex items-start gap-3 pr-4">
            <i.icon className="mt-0.5 h-6 w-6 shrink-0 text-brand-gold" aria-hidden />
            <div>
              <p className="text-sm font-bold text-brand-navy">{i.title}</p>
              <p className="text-sm text-brand-mist">{i.text}</p>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
