import { categoryLabels, getProject, projects } from "@/content/projects";
import { site } from "@/content/site";
import { OG_CONTENT_TYPE, OG_SIZE, renderOg } from "@/lib/og";

export const size = OG_SIZE;
export const contentType = OG_CONTENT_TYPE;
export const alt = `Case study · ${site.name}`;

export function generateStaticParams() {
  return projects.map((p) => ({ slug: p.slug }));
}

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const project = getProject(slug);
  return renderOg({
    eyebrow: project ? `Case study · ${categoryLabels[project.category]}` : "Case study",
    title: project?.title ?? site.name,
  });
}
