import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import { site } from "@/content/site";
import { LOGO_STROKES, LOGO_STROKE_WIDTH, diamondPath, strokePath } from "./logo";
import { mandalaShapes } from "./mandala";

/**
 * Brand-style social cards (next/og). Built at compile time for every page
 * that has an opengraph-image file: navy field, the gold mandala on the
 * right, the mark and a Cormorant headline on the left.
 */

export const OG_SIZE = { width: 1200, height: 630 };
export const OG_CONTENT_TYPE = "image/png";

const GOLD = "#D4B06A";
const GOLD_LIGHT = "#E9CF8F";
const IVORY = "#F3EBDD";

const f = (n: number) => n.toFixed(4);

function svgUri(svg: string) {
  return `data:image/svg+xml;base64,${Buffer.from(svg).toString("base64")}`;
}

function mandala(): string {
  const body = mandalaShapes()
    .map((s) => {
      if (s.kind === "circle") return `<circle r="${s.r}"/>`;
      if (s.kind === "quad")
        return `<path d="M${f(s.p0[0])} ${f(s.p0[1])} Q${f(s.p1[0])} ${f(s.p1[1])} ${f(s.p2[0])} ${f(s.p2[1])}"/>`;
      const pts = s.pts.map((p) => `${f(p[0])},${f(p[1])}`).join(" ");
      return s.closed ? `<polygon points="${pts}"/>` : `<polyline points="${pts}"/>`;
    })
    .join("");
  return svgUri(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-1.32 -1.32 2.64 2.64"><g transform="scale(1,-1)" fill="none" stroke="${GOLD}" stroke-opacity="0.32" stroke-width="0.0045" stroke-linejoin="round">${body}<circle r="0.025" fill="${GOLD_LIGHT}" stroke="none"/></g></svg>`,
  );
}

function mark(): string {
  const strokes = LOGO_STROKES.map((s) => `<path d="${strokePath(s)}"/>`).join("");
  return svgUri(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><defs><linearGradient id="g" gradientUnits="userSpaceOnUse" x1="10" y1="10" x2="90" y2="90"><stop offset="0" stop-color="${GOLD_LIGHT}"/><stop offset="0.55" stop-color="${GOLD}"/><stop offset="1" stop-color="#A8853F"/></linearGradient></defs><g fill="none" stroke="url(#g)" stroke-width="${LOGO_STROKE_WIDTH}" stroke-linecap="round" stroke-linejoin="round">${strokes}</g><path d="${diamondPath()}" fill="url(#g)"/></svg>`,
  );
}

const fontDir = join(process.cwd(), "node_modules/@fontsource/cormorant-garamond/files");
const font = (file: string) => readFile(join(fontDir, file));

export async function renderOg({
  eyebrow,
  title,
  accent,
}: {
  eyebrow: string;
  title: string;
  accent?: string;
}) {
  const [regular, italic] = await Promise.all([
    font("cormorant-garamond-latin-500-normal.woff"),
    font("cormorant-garamond-latin-500-italic.woff"),
  ]);
  const long = title.length + (accent?.length ?? 0) > 34;

  return new ImageResponse(
    <div
      style={{
        display: "flex",
        position: "relative",
        width: "100%",
        height: "100%",
        backgroundColor: "#060C18",
        backgroundImage:
          "radial-gradient(circle at 78% 50%, rgba(27,44,74,0.95) 0%, rgba(11,20,38,0.9) 38%, #060C18 72%)",
        fontFamily: "Cormorant",
        color: IVORY,
      }}
    >
      {/* eslint-disable-next-line @next/next/no-img-element -- next/og renders plain img */}
      <img
        src={mandala()}
        width={760}
        height={760}
        alt=""
        style={{ position: "absolute", right: -230, top: -65 }}
      />
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          width: "100%",
          height: "100%",
          padding: "64px 72px",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 18 }}>
          {/* eslint-disable-next-line @next/next/no-img-element -- next/og renders plain img */}
          <img src={mark()} width={64} height={64} alt="" />
          <div style={{ display: "flex", fontSize: 30, letterSpacing: 7 }}>VEDATVAYA</div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", maxWidth: 700 }}>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 16,
              fontSize: 22,
              letterSpacing: 6,
              color: GOLD,
              textTransform: "uppercase",
              marginBottom: 18,
            }}
          >
            <div style={{ display: "flex", width: 48, height: 1, backgroundColor: GOLD }} />
            {eyebrow}
          </div>
          <div
            style={{
              display: "flex",
              flexWrap: "wrap",
              fontSize: long ? 76 : 96,
              lineHeight: 1.02,
              letterSpacing: -1,
            }}
          >
            <span>{title}</span>
            {accent && (
              <span style={{ fontFamily: "Cormorant Italic", color: GOLD, marginLeft: 20 }}>
                {accent}
              </span>
            )}
          </div>
        </div>

        <div style={{ display: "flex", fontSize: 22, color: "#8A93A6", letterSpacing: 2 }}>
          {site.url.replace(/^https?:\/\//, "")}
        </div>
      </div>
    </div>,
    {
      ...OG_SIZE,
      fonts: [
        { name: "Cormorant", data: regular, weight: 500, style: "normal" },
        { name: "Cormorant Italic", data: italic, weight: 500, style: "italic" },
      ],
    },
  );
}

/** Square brand icon (apple-touch-icon and friends). */
export function renderIcon(size: number) {
  return new ImageResponse(
    <div
      style={{
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        width: "100%",
        height: "100%",
        backgroundColor: "#0B1426",
        backgroundImage: "radial-gradient(circle at 50% 40%, #1B2C4A 0%, #0B1426 70%)",
      }}
    >
      {/* eslint-disable-next-line @next/next/no-img-element -- next/og renders plain img */}
      <img src={mark()} width={size * 0.68} height={size * 0.68} alt="" />
    </div>,
    { width: size, height: size },
  );
}
