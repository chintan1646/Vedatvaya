import { site } from "@/content/site";
import { OG_CONTENT_TYPE, OG_SIZE, renderOg } from "@/lib/og";

export const alt = `${site.name} — ${site.tagline.lead} ${site.tagline.accent}`;
export const size = OG_SIZE;
export const contentType = OG_CONTENT_TYPE;

export default function Image() {
  return renderOg({
    eyebrow: "Technology studio · India",
    title: site.tagline.lead,
    accent: site.tagline.accent,
  });
}
