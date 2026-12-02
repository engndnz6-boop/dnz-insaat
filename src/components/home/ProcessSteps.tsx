import { SectionHead } from "./SectionHead";

const steps = [
  { title: "İhtiyaç ve keşif", text: "Projenizi dinler, gerekirse yerinde ölçü alırız." },
  { title: "Metraj ve teklif", text: "Malzeme listesi ve net fiyat teklifini hazırlarız." },
  { title: "Tedarik ve sevkiyat", text: "Malzemeyi toplu temin eder, şantiyeye ulaştırırız." },
  { title: "Uygulama ve teslim", text: "İsterseniz ekibimiz uygular; işi temiz teslim ederiz." },
];

export function ProcessSteps() {
  return (
    <section className="bg-brand-paper py-20 sm:py-24">
      <div className="container-page">
        <SectionHead
          kicker="Çalışma biçimi"
          title="Teklifi aldığınız günden teslime kadar net süreç."
        />
        <ol className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {steps.map((s, i) => (
            <li key={s.title} className="rounded-lg border border-black/5 bg-white p-6 shadow-red">
              <span className="type-wide text-3xl font-bold text-brand-gold">
                {String(i + 1).padStart(2, "0")}
              </span>
              <h3 className="mt-3 font-bold text-brand-navy">{s.title}</h3>
              <p className="mt-1.5 text-sm leading-relaxed text-brand-mist">{s.text}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
