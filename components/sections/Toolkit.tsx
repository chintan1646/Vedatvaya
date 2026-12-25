import { sections, toolkit } from "@/content/copy";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { ToolIcon } from "@/components/ui/ToolIcon";

function ToolCard({ name }: { name: string }) {
  return (
    <li className="group/tool flex h-24 w-[11.5rem] shrink-0 items-center gap-4 rounded-2xl border border-ivory-100/10 bg-navy-800/60 px-5 transition-[border-color,background-color,box-shadow] duration-500 ease-veda hover:border-gold-500/50 hover:bg-navy-800 hover:shadow-[0_0_40px_-16px_var(--gold-500)] md:h-28 md:w-[13.5rem]">
      <ToolIcon
        name={name}
        className="h-8 w-8 shrink-0 text-ivory-100/55 transition-colors duration-500 ease-veda group-hover/tool:text-gold-500"
      />
      <span className="font-label text-[0.74rem] tracking-[0.08em] text-ivory-100/80 transition-colors duration-500 group-hover/tool:text-ivory-100">
        {name}
      </span>
    </li>
  );
}

/**
 * Infinite marquee: the list is rendered twice and slid by exactly one copy
 * (CSS, so it costs nothing on the main thread). Hover pauses the row.
 * Reduced motion: no animation; the row scrolls sideways instead.
 */
function Marquee({ items, reverse, label }: { items: string[]; reverse?: boolean; label: string }) {
  return (
    <div className="group/marquee relative overflow-hidden before:pointer-events-none before:absolute before:inset-y-0 before:left-0 before:z-10 before:w-[8%] before:bg-gradient-to-r before:from-navy-950 before:to-transparent after:pointer-events-none after:absolute after:inset-y-0 after:right-0 after:z-10 after:w-[8%] after:bg-gradient-to-l after:from-navy-950 after:to-transparent reduced:overflow-x-auto reduced:before:hidden reduced:after:hidden">
      <div
        className={`flex w-max gap-4 py-2 pr-4 group-hover/marquee:[animation-play-state:paused] reduced:animate-none ${
          reverse
            ? "animate-[marquee_60s_linear_infinite_reverse]"
            : "animate-[marquee_55s_linear_infinite]"
        }`}
      >
        <ul aria-label={label} className="flex gap-4">
          {items.map((t) => (
            <ToolCard key={t} name={t} />
          ))}
        </ul>
        <ul aria-hidden className="flex gap-4 reduced:hidden">
          {items.map((t) => (
            <ToolCard key={t} name={t} />
          ))}
        </ul>
      </div>
    </div>
  );
}

export function Toolkit() {
  const copy = sections.toolkit;
  return (
    <section
      id="toolkit"
      aria-labelledby="toolkit-title"
      className="divider-draw relative z-10 overflow-hidden bg-navy-950 py-32 md:py-40"
    >
      <div className="container-veda">
        <SectionHeading
          id="toolkit-title"
          label={copy.label}
          title={copy.title}
          accent={copy.accent}
        />
      </div>
      <div className="mt-16 flex flex-col gap-4">
        <Marquee items={toolkit.rowA} label={copy.label} />
        <Marquee items={toolkit.rowB} label={copy.label} reverse />
      </div>
    </section>
  );
}
