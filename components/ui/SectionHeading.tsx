type Props = {
  id?: string;
  label: string;
  title: string;
  accent?: string;
  /** Put the gold italic accent on its own line. */
  stacked?: boolean;
  className?: string;
};

/** Gold wide-tracked label above a large serif title with a gold italic accent. */
export function SectionHeading({ id, label, title, accent, stacked = false, className }: Props) {
  return (
    <div className={className}>
      <p className="label flex items-center gap-4 text-gold-500">
        <span aria-hidden className="h-px w-10 bg-gold-500/60" />
        {label}
      </p>
      <h2
        id={id}
        className="mt-6 font-display text-[clamp(2.5rem,6vw,5.5rem)] leading-[0.95] font-light text-ivory-100"
      >
        {title}
        {accent && (
          <>
            {stacked ? <br /> : " "}
            <em className="text-gold-gradient font-normal">{accent}</em>
          </>
        )}
      </h2>
    </div>
  );
}
