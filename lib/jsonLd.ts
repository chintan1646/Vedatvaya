import { services } from "@/content/services";
import { site } from "@/content/site";

/**
 * schema.org data for search engines. Built only from content files:
 * nothing here is invented (no ratings, no founding date, no address).
 */

const orgId = `${site.url}/#organization`;

export function organizationJsonLd() {
  const sameAs = Object.values(site.socials).filter(Boolean);
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Organization",
        "@id": orgId,
        name: site.name,
        alternateName: [site.shortName, site.devanagari],
        url: site.url,
        logo: `${site.url}/apple-icon`,
        email: site.contact.email,
        description: site.description,
        slogan: `${site.tagline.lead} ${site.tagline.accent}`,
        areaServed: "Worldwide",
        address: { "@type": "PostalAddress", addressCountry: "IN" },
        ...(sameAs.length ? { sameAs } : {}),
      },
      {
        "@type": "WebSite",
        "@id": `${site.url}/#website`,
        url: site.url,
        name: site.name,
        publisher: { "@id": orgId },
        inLanguage: "en",
      },
      ...services.map((s) => ({
        "@type": "Service",
        "@id": `${site.url}/#service-${s.slug}`,
        name: s.title,
        serviceType: s.title,
        description: s.description,
        provider: { "@id": orgId },
        areaServed: "Worldwide",
        url: `${site.url}/#services`,
      })),
    ],
  };
}

export function breadcrumbJsonLd(items: { name: string; path: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((it, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: it.name,
      item: new URL(it.path, site.url).toString(),
    })),
  };
}

/** Safe inside <script>: JSON can't close the tag or open a comment. */
export function serializeJsonLd(data: unknown): string {
  return JSON.stringify(data).replace(/</g, "\\u003c");
}
