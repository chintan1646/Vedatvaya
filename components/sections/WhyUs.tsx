import { sections, whyUs } from "@/content/copy";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { Reveal } from "@/components/ui/Reveal";

type IconKey = (typeof whyUs)[number]["icon"];

/** Thin gold line icons, drawn on a 48 box. */
const icons: Record<IconKey, React.ReactNode> = {
  scale: (
    <>
      <path d="M24 8v32M14 40h20M10 14h28" />
      <path d="M10 14 4 28a6 6 0 0 0 12 0Z M38 14l-6 14a6 6 0 0 0 12 0Z" />
      <circle cx="24" cy="8" r="2" />
    </>
  ),
  spark: (
    <>
      <path d="M24 6c1.5 8.5 5.5 12.5 14 14-8.5 1.5-12.5 5.5-14 14-1.5-8.5-5.5-12.5-14-14 8.5-1.5 12.5-5.5 14-14Z" />
      <path d="M38 32c.6 3.4 2.2 5 5.6 5.6-3.4.6-5 2.2-5.6 5.6-.6-3.4-2.2-5-5.6-5.6 3.4-.6 5-2.2 5.6-5.6Z" />
    </>
  ),
  link: (
    <>
      <circle cx="14" cy="16" r="6" />
      <circle cx="34" cy="32" r="6" />
      <path d="M18.5 20 29.5 28" />
      <path d="M6 40c2-5 5-7 8-7M42 8c-2 5-5 7-8 7" opacity="0.6" />
    </>
  ),
  shield: (
    <>
      <path d="M24 5 39 11v12c0 10-6.5 16.5-15 20-8.5-3.5-15-10-15-20V11Z" />
      <path d="m17 24 5 5 9-10" />
    </>
  ),
};

/**
 * Value cards. Deliberately no stats, client logos or testimonials here —
 * see components/sections/Testimonials (hidden until real quotes exist).
 */
export function WhyUs() {
  const copy = sections.why;
  return (
    <section
      id="about"
      aria-labelledby="about-title"
      className="divider-draw relative z-10 bg-navy-900 py-32 md:py-44"
    >
      <div className="container-veda">
        <SectionHeading
          id="about-title"
          label={copy.label}
          title={copy.title}
          accent={copy.accent}
        />
        <Reveal as="ul" className="mt-16 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {whyUs.map((v) => (
            <li
              key={v.title}
              data-reveal=""
              className="group relative overflow-hidden rounded-2xl border border-gold-500/15 bg-navy-800/50 p-7 transition-[border-color,background-color] duration-500 ease-veda hover:border-gold-500/45 hover:bg-navy-800 md:p-8"
            >
              <span
                aria-hidden
                className="absolute inset-x-0 top-0 h-px origin-left scale-x-0 bg-gradient-to-r from-gold-500 to-transparent transition-transform duration-700 ease-veda group-hover:scale-x-100"
              />
              <svg
                viewBox="0 0 48 48"
                aria-hidden
                fill="none"
                stroke="currentColor"
                strokeWidth="1.3"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="h-12 w-12 text-gold-500"
              >
                {icons[v.icon]}
              </svg>
              <h3 className="mt-10 font-display text-[1.75rem] leading-[1.05] text-ivory-100">
                {v.title}
              </h3>
              <p className="mt-4 text-[0.95rem] leading-relaxed text-slate-400">{v.body}</p>
            </li>
          ))}
        </Reveal>
      </div>
    </section>
  );
}
