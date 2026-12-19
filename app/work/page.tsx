import type { Metadata } from "next";
import { projectPage } from "@/content/copy";
import { ProjectsGrid } from "@/components/sections/ProjectsGrid";

export const metadata: Metadata = {
  title: "Work",
  description:
    "Projects by Vedatvaya Technologies across AI agents, web, mobile, backend, cloud and marketing.",
  alternates: { canonical: "/work" },
  openGraph: { title: "Work", url: "/work" },
};

/** Every project, with the same filters and cards as the home page grid. */
export default function WorkPage() {
  return (
    <div className="pt-16 md:pt-20">
      <ProjectsGrid headingLevel="h1" intro={projectPage.workIntro} eager />
    </div>
  );
}
