import { site } from "@/content/site";
import { testimonials } from "@/content/testimonials";
import { Reveal } from "@/components/ui/Reveal";

/**
 * Client quotes. Renders nothing unless BOTH site.features.showTestimonials
 * is true AND content/testimonials.ts has entries — never ship invented quotes.
 */
export function Testimonials() {
  if (!site.features.showTestimonials || testimonials.length === 0) return null;

  return (
    <section
      aria-label="Testimonials"
      className="divider-draw relative z-10 bg-navy-900 py-28 md:py-36"
    >
      <Reveal as="ul" className="container-veda grid gap-6 md:grid-cols-2">
        {testimonials.map((t) => (
          <li
            key={`${t.name}-${t.company ?? ""}`}
            data-reveal=""
            className="rounded-2xl border border-gold-500/15 bg-navy-800/50 p-8 md:p-10"
          >
            <figure>
              <blockquote className="font-display text-[clamp(1.4rem,2.4vw,2rem)] leading-snug text-ivory-100">
                “{t.quote}”
              </blockquote>
              <figcaption className="mt-8 text-sm text-slate-400">
                <span className="text-ivory-100">{t.name}</span> · {t.role}
                {t.company ? `, ${t.company}` : ""}
              </figcaption>
            </figure>
          </li>
        ))}
      </Reveal>
    </section>
  );
}
