import type { Metadata } from "next";
import { Hero } from "@/components/home/Hero";
import { TrustStrip } from "@/components/home/TrustStrip";
import { B2BSection } from "@/components/home/B2BSection";
import { FeaturedProjects } from "@/components/home/FeaturedProjects";
import { ServicesSection } from "@/components/home/ServicesSection";
import { ProcessSteps } from "@/components/home/ProcessSteps";
import { MissionBand } from "@/components/home/MissionBand";
import { QuoteSection } from "@/components/home/QuoteSection";
import { ContactBand } from "@/components/home/ContactBand";
import { projects } from "@/lib/data/projects";

export const metadata: Metadata = {
  alternates: { canonical: "/" },
};

export default function HomePage() {
  return (
    <>
      <Hero />
      <TrustStrip />
      <B2BSection />
      <div className="bg-brand-soft">
        <FeaturedProjects projects={projects} limit={3} />
      </div>
      <ServicesSection />
      <ProcessSteps />
      <MissionBand />
      <QuoteSection />
      <ContactBand />
    </>
  );
}
