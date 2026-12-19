// Generates navy/gold placeholder images for the sample projects.
// Usage: pnpm gen:placeholders   (writes to public/projects)
import sharp from "sharp";
import { mkdir } from "node:fs/promises";
import path from "node:path";

const OUT = path.resolve("public/projects");

const items = [
  { slug: "sample-ai-support-agent", label: "AI AGENT", title: "Support Copilot", hue: "#7B5CC9" },
  { slug: "sample-studio-website", label: "WEB", title: "Brand Website", hue: "#3E7BD6" },
  { slug: "sample-fitness-app", label: "MOBILE APP", title: "Habit Tracker", hue: "#2FA39A" },
  { slug: "sample-booking-api", label: "BACKEND", title: "Booking API", hue: "#C45A4A" },
  { slug: "sample-cloud-migration", label: "CLOUD", title: "Cloud Migration", hue: "#4C9BD4" },
  {
    slug: "sample-knowledge-assistant",
    label: "AI AGENT",
    title: "Knowledge Assistant",
    hue: "#9A6BD8",
  },
  { slug: "sample-saas-dashboard", label: "WEB", title: "SaaS Dashboard", hue: "#3FA0C9" },
  {
    slug: "sample-growth-campaign",
    label: "DIGITAL MARKETING",
    title: "Launch Campaign",
    hue: "#C9568E",
  },
];

function mandala(cx, cy, r) {
  const parts = [];
  for (let i = 1; i <= 5; i++) {
    parts.push(`<circle cx="${cx}" cy="${cy}" r="${(r * i) / 5}" />`);
  }
  // interlocking triangles
  for (let k = 0; k < 4; k++) {
    const s = r * (0.35 + k * 0.15);
    const up = k % 2 === 0 ? 1 : -1;
    const pts = [0, 1, 2]
      .map((j) => {
        const a = (j * 2 * Math.PI) / 3 - (up * Math.PI) / 2;
        return `${cx + s * Math.cos(a)},${cy + s * Math.sin(a)}`;
      })
      .join(" ");
    parts.push(`<polygon points="${pts}" />`);
  }
  // lotus petals
  for (let p = 0; p < 16; p++) {
    const a = (p / 16) * Math.PI * 2;
    const x1 = cx + Math.cos(a) * r * 0.8;
    const y1 = cy + Math.sin(a) * r * 0.8;
    const x2 = cx + Math.cos(a) * r * 1.0;
    const y2 = cy + Math.sin(a) * r * 1.0;
    parts.push(`<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" />`);
  }
  return parts.join("");
}

function svg({ w, h, label, hue }) {
  const r = Math.min(w, h) * 0.42;
  const cx = w * 0.68;
  const cy = h * 0.42;
  const fs = Math.round(Math.min(w, h) * 0.075);
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">
  <defs>
    <radialGradient id="bg" cx="70%" cy="35%" r="85%">
      <stop offset="0" stop-color="${hue}" stop-opacity="0.45"/>
      <stop offset="0.45" stop-color="#132038"/>
      <stop offset="1" stop-color="#060C18"/>
    </radialGradient>
    <linearGradient id="fade" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0.45" stop-color="#060C18" stop-opacity="0"/>
      <stop offset="1" stop-color="#060C18" stop-opacity="0.85"/>
    </linearGradient>
  </defs>
  <rect width="100%" height="100%" fill="url(#bg)"/>
  <g fill="none" stroke="#D4B06A" stroke-opacity="0.38" stroke-width="${Math.max(1, w / 900)}">${mandala(cx, cy, r)}</g>
  <circle cx="${cx}" cy="${cy}" r="${r * 0.05}" fill="#E9CF8F" fill-opacity="0.9"/>
  <rect width="100%" height="100%" fill="url(#fade)"/>
  <text x="${w * 0.06}" y="${h * 0.1}" fill="#D4B06A" font-family="Montserrat, Arial, sans-serif" font-size="${Math.round(fs * 0.32)}" letter-spacing="${fs * 0.1}">PLACEHOLDER · ${label}</text>
</svg>`;
}

await mkdir(OUT, { recursive: true });
for (const it of items) {
  for (const [suffix, w, h] of [
    ["16x9", 1600, 900],
    ["9x14", 900, 1400],
  ]) {
    const file = path.join(OUT, `${it.slug}-${suffix}.webp`);
    await sharp(Buffer.from(svg({ w, h, ...it })))
      .webp({ quality: 82 })
      .toFile(file);
    console.log("wrote", path.relative(process.cwd(), file));
  }
}
