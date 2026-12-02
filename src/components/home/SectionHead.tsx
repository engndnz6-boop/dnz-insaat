import type { ReactNode } from "react";

/** Bölüm başlığı: numara + etiket + geniş kesimli başlık + açıklama */
export function SectionHead({
  no,
  kicker,
  title,
  text,
  action,
  as = "h2",
}: {
  no?: string;
  kicker: string;
  title: string;
  text?: string;
  action?: ReactNode;
  as?: "h1" | "h2";
}) {
  const Title = as;
  return (
    <div className="flex flex-col gap-5 border-b border-brand-navy/15 pb-8 sm:flex-row sm:items-end sm:justify-between">
      <div className="max-w-2xl">
        <p className="flex items-center gap-3 text-xs font-semibold uppercase tracking-[0.22em] text-brand-gold">
          {no ? <span className="type-wide text-brand-navy">{no}</span> : null}
          {no ? <span className="h-px w-8 bg-brand-navy/30" aria-hidden /> : null}
          {kicker}
        </p>
        <Title className="home-heading mt-4">{title}</Title>
        {text ? (
          <p className="mt-3 text-base leading-relaxed text-brand-mist sm:text-lg">{text}</p>
        ) : null}
      </div>
      {action ? <div className="shrink-0">{action}</div> : null}
    </div>
  );
}
