import type { Metadata, Viewport } from "next";
import "./globals.css";
import { fontVariables } from "@/lib/fonts";
import { site } from "@/content/site";
import { Nav } from "@/components/ui/Nav";
import { SmoothScroll } from "@/components/ui/SmoothScroll";
import { Footer } from "@/components/sections/Footer";
import { Cursor } from "@/components/ui/Cursor";
import { PageCurtain } from "@/components/ui/PageCurtain";
import { SectionDividers } from "@/components/ui/SectionDividers";
import { Analytics } from "@vercel/analytics/next";

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: {
    default: `${site.name} — ${site.tagline.lead} ${site.tagline.accent}`,
    template: `%s · ${site.shortName}`,
  },
  description: site.description,
  applicationName: site.name,
  keywords: [
    "AI agent development",
    "web development",
    "mobile app development",
    "backend development",
    "cloud AWS Azure",
    "digital marketing",
    "India",
  ],
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    siteName: site.name,
    locale: site.locale,
    url: "/",
  },
  twitter: { card: "summary_large_image" },
  robots: { index: true, follow: true },
};

export const viewport: Viewport = {
  themeColor: "#0B1426",
  colorScheme: "dark",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={fontVariables} suppressHydrationWarning>
      <head>
        {/* Hide the preloader before first paint on repeat visits (no flash). */}
        <script
          dangerouslySetInnerHTML={{
            __html: `try{if(sessionStorage.getItem("veda:intro-seen")==="1")document.documentElement.classList.add("intro-seen")}catch(e){}`,
          }}
        />
        <noscript>
          <style>{`[data-preloader]{display:none!important}`}</style>
        </noscript>
      </head>
      {/* Extensions such as Grammarly add attributes to <body> before React
          hydrates; this ignores only <body>'s own attributes, not its children. */}
      <body suppressHydrationWarning>
        <a
          href="#main"
          className="label fixed top-3 left-3 z-[100] -translate-y-20 rounded-full bg-gold-500 px-5 py-3 text-navy-950 focus:translate-y-0"
        >
          Skip to content
        </a>
        <SmoothScroll />
        <Nav />
        <main id="main">{children}</main>
        <Footer />
        <SectionDividers />
        <PageCurtain />
        <Cursor />
        <div className="grain" aria-hidden />
        {/* Vercel Web Analytics is cookieless. Off until NEXT_PUBLIC_ANALYTICS=vercel. */}
        {process.env.NEXT_PUBLIC_ANALYTICS === "vercel" && <Analytics />}
      </body>
    </html>
  );
}
