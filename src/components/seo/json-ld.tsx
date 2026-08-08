import { absoluteUrl, SITE_NAME, SITE_URL } from "@/lib/site";

const graph = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Organization",
      "@id": `${SITE_URL}/#organization`,
      name: SITE_NAME,
      url: SITE_URL,
      logo: absoluteUrl("/icon.svg"),
      contactPoint: {
        "@type": "ContactPoint",
        telephone: "+256786553418",
        contactType: "customer support",
        areaServed: "UG",
        availableLanguage: "English",
      },
    },
    {
      "@type": "LocalBusiness",
      "@id": `${SITE_URL}/#localbusiness`,
      name: SITE_NAME,
      description:
        "Rental management software for landlords, property managers and residents in Arua, Uganda.",
      url: SITE_URL,
      image: absoluteUrl("/images/arua-apartments-hero.png"),
      telephone: "+256786553418",
      address: {
        "@type": "PostalAddress",
        addressLocality: "Arua",
        addressRegion: "Northern Region",
        addressCountry: "UG",
      },
      geo: {
        "@type": "GeoCoordinates",
        latitude: 3.035278,
        longitude: 30.910833,
      },
      areaServed: {
        "@type": "City",
        name: "Arua",
        containedInPlace: { "@type": "Country", name: "Uganda" },
      },
      parentOrganization: { "@id": `${SITE_URL}/#organization` },
    },
    {
      "@type": "SoftwareApplication",
      "@id": `${SITE_URL}/#software`,
      name: "Arua Rental Management Software",
      alternateName: "Arua Property Intelligence System",
      url: SITE_URL,
      applicationCategory: "PropertyManagementSoftware",
      applicationSubCategory: "Property management software",
      operatingSystem: "Web",
      description:
        "A property intelligence platform for rental operations, leasing, rent collection, maintenance and reporting in Arua, Uganda.",
      image: absoluteUrl("/images/arua-apartments-hero.png"),
      offers: {
        "@type": "Offer",
        availability: "https://schema.org/OnlineOnly",
        areaServed: { "@type": "Country", name: "Uganda" },
      },
      provider: { "@id": `${SITE_URL}/#organization` },
    },
    {
      "@type": "WebSite",
      "@id": `${SITE_URL}/#website`,
      name: SITE_NAME,
      url: SITE_URL,
      inLanguage: "en-UG",
      publisher: { "@id": `${SITE_URL}/#organization` },
    },
  ],
};

export function JsonLd() {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(graph).replace(/</g, "\\u003c") }}
    />
  );
}
