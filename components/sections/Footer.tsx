import { footer as copy } from "@/content/copy";
import { footerLinks, site } from "@/content/site";
import { AnchorLink } from "@/components/ui/AnchorLink";
import { LogoMark } from "@/components/ui/LogoMark";
import { SocialIcon, type Network } from "@/components/ui/SocialIcon";
import { Year } from "@/components/ui/Year";

export function Footer() {
  const socials = Object.entries(site.socials).filter(([, href]) => href) as [Network, string][];

  return (
    <footer className="divider-draw relative z-10 overflow-hidden bg-navy-950 pt-24">
      <div className="container-veda grid gap-16 pb-16 md:grid-cols-12">
        <div className="md:col-span-5">
          <LogoMark className="h-20 w-20" id="footer-logo" />
          <p className="mt-8 font-display text-4xl leading-tight text-ivory-100">
            {site.tagline.lead}
            <br />
            <em className="text-gold-gradient">{site.tagline.accent}</em>
          </p>
          <p className="mt-5 max-w-sm text-sm leading-relaxed text-slate-400">{copy.blurb}</p>
        </div>

        <nav aria-label="Footer" className="grid grid-cols-2 gap-8 md:col-span-4">
          {footerLinks.map((group) => (
            <div key={group.title}>
              <h2 className="label text-gold-500">{group.title}</h2>
              <ul className="mt-4 space-y-1">
                {group.links.map((l) => (
                  <li key={l.href}>
                    <AnchorLink
                      href={l.href}
                      className="inline-block py-1.5 text-sm text-ivory-100/75 transition-colors duration-500 hover:text-gold-300"
                    >
                      {l.label}
                    </AnchorLink>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </nav>

        <div className="md:col-span-3">
          <h2 className="label text-gold-500">Say hello</h2>
          <a
            href={`mailto:${site.contact.email}`}
            className="mt-5 block font-display text-2xl text-ivory-100 transition-colors duration-500 hover:text-gold-300"
          >
            {site.contact.email}
          </a>
          <ul className="mt-6 flex gap-3">
            {socials.map(([network, href]) => (
              <li key={network}>
                <SocialIcon network={network} href={href} />
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div className="container-veda flex flex-col gap-3 border-t border-gold-500/10 py-6 text-xs text-slate-400 sm:flex-row sm:items-center sm:justify-between">
        <p>
          © <Year /> {site.name}. All rights reserved.
        </p>
        <p className="label text-[0.6rem] text-gold-500/80">
          {copy.crafted} <span className="font-deva tracking-normal">· {site.devanagari}</span>
        </p>
      </div>

      {/* Giant wordmark, cropped by the bottom edge. An SVG so it always spans
          the full width exactly, whatever the window size or font metrics. */}
      <svg
        aria-hidden
        viewBox="0 0 1000 110"
        className="pointer-events-none block w-full select-none"
        preserveAspectRatio="xMidYMin meet"
      >
        <text
          x="500"
          y="128"
          textAnchor="middle"
          textLength="980"
          lengthAdjust="spacing"
          fontSize="170"
          className="font-display font-medium"
          fill="none"
          stroke="rgba(212,176,106,0.35)"
          strokeWidth="1"
          vectorEffect="non-scaling-stroke"
        >
          VEDATVAYA
        </text>
      </svg>
    </footer>
  );
}
