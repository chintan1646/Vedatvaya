import type { Metadata } from "next";
import Image from "next/image";
import { AnchorLink } from "@/components/ui/AnchorLink";
import { notFound } from "next/navigation";
import { categoryLabels, getProject, projects } from "@/content/projects";
import { projectPage as copy } from "@/content/copy";
import { ParallaxImage } from "@/components/ui/ParallaxImage";
import { Button } from "@/components/ui/Button";
import { JsonLd } from "@/components/ui/JsonLd";
import { breadcrumbJsonLd } from "@/lib/jsonLd";

type Params = { slug: string };

export const dynamicParams = false;

export function generateStaticParams(): Params[] {
  return projects.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: { params: Promise<Params> }): Promise<Metadata> {
  const { slug } = await params;
  const project = getProject(slug);
  if (!project) return {};
  // The social card comes from ./opengraph-image.tsx.
  return {
    title: project.title,
    description: project.summary,
    alternates: { canonical: `/work/${project.slug}` },
    openGraph: {
      type: "article",
      title: project.title,
      description: project.summary,
      url: `/work/${project.slug}`,
    },
  };
}

/**
 * Gallery images keep their shape in the masonry. Sizes come from a
 * `-WIDTHxHEIGHT` suffix in the file name (e.g. shot-16x9.webp); otherwise 16:9.
 */
function galleryRatio(src: string): [number, number] {
  const m = src.match(/-(\d+)x(\d+)\.[a-z0-9]+$/i);
  return m ? [Number(m[1]), Number(m[2])] : [16, 9];
}

function Block({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <section className="grid gap-6 border-t border-gold-500/10 py-14 md:grid-cols-[minmax(0,1fr)_minmax(0,2fr)] md:gap-12 md:py-20">
      <h2 className="label text-gold-500">{label}</h2>
      <div>{children}</div>
    </section>
  );
}

export default async function ProjectPage({ params }: { params: Promise<Params> }) {
  const { slug } = await params;
  const project = getProject(slug);
  if (!project) notFound();

  const index = projects.findIndex((p) => p.slug === project.slug);
  const next = projects[(index + 1) % projects.length];
  const meta = [
    { label: copy.meta.category, value: categoryLabels[project.category] },
    { label: copy.meta.client, value: project.client },
    { label: copy.meta.year, value: String(project.year) },
    { label: copy.meta.role, value: project.role },
  ].filter((m) => m.value);

  return (
    <article className="pt-32 md:pt-40">
      <JsonLd
        data={breadcrumbJsonLd([
          { name: "Home", path: "/" },
          { name: "Work", path: "/work" },
          { name: project.title, path: `/work/${project.slug}` },
        ])}
      />
      <header className="container-veda">
        <AnchorLink
          href="/work"
          className="label inline-flex items-center gap-3 text-slate-400 transition-colors duration-300 hover:text-gold-300"
        >
          <span aria-hidden>←</span>
          {copy.back}
        </AnchorLink>
        <p className="label mt-10 text-gold-500">{categoryLabels[project.category]}</p>
        <h1 className="mt-5 max-w-5xl font-display text-[clamp(2.75rem,7vw,6.5rem)] leading-[0.95] font-light text-ivory-100">
          {project.title}
        </h1>
        <p className="mt-6 max-w-2xl text-lg leading-relaxed text-ivory-100/75">
          {project.summary}
        </p>

        {project.placeholder && (
          <p className="mt-8 inline-block rounded-full border border-gold-500/30 bg-gold-500/5 px-5 py-2.5 text-[0.8rem] text-gold-300">
            {copy.placeholderNotice}
          </p>
        )}

        <dl className="mt-12 grid grid-cols-2 gap-x-8 gap-y-6 border-t border-gold-500/10 pt-8 md:grid-cols-4">
          {meta.map((m) => (
            <div key={m.label}>
              <dt className="label text-[0.6rem] text-slate-400">{m.label}</dt>
              <dd className="mt-2 text-ivory-100">{m.value}</dd>
            </div>
          ))}
        </dl>

        <div className="mt-8">
          <h2 className="sr-only">{copy.tech}</h2>
          <ul className="flex flex-wrap gap-2">
            {project.tech.map((t) => (
              <li
                key={t}
                className="rounded-full border border-gold-500/25 px-4 py-2 font-label text-[0.68rem] tracking-[0.12em] text-ivory-100/85"
              >
                {t}
              </li>
            ))}
          </ul>
        </div>
      </header>

      <div className="container-veda mt-16">
        <ParallaxImage
          src={project.thumbnail}
          alt={project.title}
          priority
          sizes="(min-width: 1408px) 1312px, 92vw"
          className="aspect-video max-h-[80vh] rounded-2xl border border-gold-500/15"
        />
      </div>

      <div className="container-veda mt-20">
        {project.challenge && (
          <Block label={copy.challenge}>
            <p className="max-w-3xl text-[1.15rem] leading-relaxed text-ivory-100/85">
              {project.challenge}
            </p>
          </Block>
        )}
        {project.solution && (
          <Block label={copy.solution}>
            <p className="max-w-3xl text-[1.15rem] leading-relaxed text-ivory-100/85">
              {project.solution}
            </p>
          </Block>
        )}
        {project.results && project.results.length > 0 && (
          <Block label={copy.results}>
            <dl className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
              {project.results.map((r) => (
                <div key={r.label} className="flex flex-col-reverse">
                  <dt className="mt-2 text-sm text-slate-400">{r.label}</dt>
                  <dd className="text-gold-gradient font-display text-5xl">{r.value}</dd>
                </div>
              ))}
            </dl>
          </Block>
        )}
        {project.gallery && project.gallery.length > 0 && (
          <Block label={copy.gallery}>
            <div className="columns-1 gap-5 sm:columns-2 [&>*]:mb-5">
              {project.gallery.map((src, i) => {
                const [w, h] = galleryRatio(src);
                return (
                  <Image
                    key={src}
                    src={src}
                    alt={`${project.title} — ${i + 1}`}
                    width={w * 100}
                    height={h * 100}
                    sizes="(min-width: 768px) 30vw, 92vw"
                    className="h-auto w-full break-inside-avoid rounded-xl border border-gold-500/10"
                  />
                );
              })}
            </div>
          </Block>
        )}
        {(project.caseStudyPdf || project.liveUrl) && (
          <div className="flex flex-wrap gap-4 border-t border-gold-500/10 py-14">
            {project.caseStudyPdf && (
              <Button href={project.caseStudyPdf} external variant="outline" arrow>
                {copy.caseStudy}
              </Button>
            )}
            {project.liveUrl && (
              <Button href={project.liveUrl} external variant="outline" arrow>
                {copy.live}
              </Button>
            )}
          </div>
        )}
      </div>

      <AnchorLink
        href={`/work/${next.slug}`}
        className="group relative mt-16 block overflow-hidden border-t border-gold-500/15 bg-navy-950"
      >
        <Image
          src={next.thumbnail}
          alt=""
          fill
          sizes="100vw"
          className="object-cover opacity-25 transition-[opacity,transform] duration-[900ms] ease-veda group-hover:scale-105 group-hover:opacity-40"
        />
        <span className="container-veda relative flex flex-col gap-4 py-24 md:py-32">
          <span className="label text-gold-500">{copy.next}</span>
          <span className="flex items-end justify-between gap-6">
            <span className="font-display text-[clamp(2.25rem,6vw,5.5rem)] leading-[0.95] font-light text-ivory-100">
              {next.title}
            </span>
            <span
              aria-hidden
              className="grid h-16 w-16 shrink-0 place-items-center rounded-full border border-gold-500/50 text-2xl text-gold-300 transition-transform duration-500 ease-veda group-hover:translate-x-1 group-hover:-translate-y-1"
            >
              ↗
            </span>
          </span>
        </span>
      </AnchorLink>
    </article>
  );
}
