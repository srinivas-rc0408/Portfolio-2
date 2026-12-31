import type { Metadata } from "next";
import { SITE_URL, OG_IMAGE_URL } from "@/lib/seo-config";
import { jsonLd } from "@/lib/jsonld";
import { CONTACT_EMAIL } from "@/lib/portfolio-data";
import HomeTerminal from "@/components/HomeTerminal";

/**
 * Home page — a server component so the JSON-LD is in the initial HTML (best
 * for crawlers, and no client "script tag in a component" warning). The
 * interactive terminal is a client child (HomeTerminal).
 */
// Each route declares its own canonical; the root layout no longer sets a
// default one, which every page used to inherit on top of its own.
export const metadata: Metadata = {
  alternates: { canonical: SITE_URL },
};

export default function Home() {
  const personSchema = {
    "@context": "https://schema.org",
    "@type": "Person",
    name: "Srinivas R C",
    jobTitle: "AI/ML Engineer",
    description:
      "AI/ML Engineer building web applications powered by Large Language Models and agentic systems",
    image: OG_IMAGE_URL,
    email: CONTACT_EMAIL,
    address: {
      "@type": "PostalAddress",
      addressLocality: "Bengaluru",
      addressRegion: "Karnataka",
      addressCountry: "India",
    },
    knowsAbout: [
      "Python",
      "Machine Learning",
      "Large Language Models",
      "Agentic Frameworks",
      "Prompt Engineering",
      "Linux Administration",
      "AI Engineering",
    ],
    sameAs: ["https://github.com/srinivas-rc0408"],
    alumniOf: {
      "@type": "EducationalOrganization",
      name: "REVA University",
      sameAs: "https://www.reva.edu.in/",
    },
    workLocation: {
      "@type": "Place",
      name: "Bengaluru, Karnataka, India",
    },
    url: `${SITE_URL}/`,
    mainEntityOfPage: {
      "@type": "WebPage",
      "@id": `${SITE_URL}/`,
    },
  };

  const breadcrumbSchema = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: SITE_URL },
    ],
  };

  // WebSite schema lives site-wide in the root layout — not duplicated here.
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: jsonLd(personSchema) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: jsonLd(breadcrumbSchema) }}
      />
      <HomeTerminal />
    </>
  );
}
