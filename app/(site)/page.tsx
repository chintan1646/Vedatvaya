import { Hero } from "@/components/sections/Hero";
import { Preloader } from "@/components/ui/Preloader";
import { SceneLoader } from "@/components/three/SceneLoader";
import { Manifesto } from "@/components/sections/Manifesto";
import { Services } from "@/components/sections/Services";
import { FeaturedCarousel } from "@/components/sections/FeaturedCarousel";
import { ProjectsGrid } from "@/components/sections/ProjectsGrid";
import { Process } from "@/components/sections/Process";
import { Toolkit } from "@/components/sections/Toolkit";
import { WhyUs } from "@/components/sections/WhyUs";
import { Testimonials } from "@/components/sections/Testimonials";
import { Contact } from "@/components/sections/Contact";
import { JsonLd } from "@/components/ui/JsonLd";
import { organizationJsonLd } from "@/lib/jsonLd";

/**
 * Home, top to bottom: the story runs mandala → neural network in the hero
 * and comes back to the mandala behind Contact.
 */
export default function HomePage() {
  return (
    <>
      <JsonLd data={organizationJsonLd()} />
      <Preloader />
      <SceneLoader />
      <Hero />
      <Manifesto />
      <Services />
      <FeaturedCarousel />
      <ProjectsGrid id="projects" limit={6} showViewAll />
      <Process />
      <Toolkit />
      <WhyUs />
      <Testimonials />
      <Contact />
    </>
  );
}
