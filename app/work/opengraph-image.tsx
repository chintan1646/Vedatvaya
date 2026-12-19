import { site } from "@/content/site";
import { OG_CONTENT_TYPE, OG_SIZE, renderOg } from "@/lib/og";

export const size = OG_SIZE;
export const contentType = OG_CONTENT_TYPE;
export const alt = `Work · ${site.name}`;

export default function Image() {
  return renderOg({ eyebrow: "Selected work", title: "Beyond the", accent: "Code" });
}
