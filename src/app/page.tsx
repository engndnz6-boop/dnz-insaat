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
import { getPublishedProjects } from "@/lib/projects-server";

export const metadata: Metadata = {
  alternates: { canonical: "/" },
};

export const revalidate = 60;

export default async function HomePage() {
  const projects = await getPublishedProjects();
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
