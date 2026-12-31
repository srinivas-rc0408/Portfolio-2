import { Metadata } from "next";
import PageShell from "@/components/PageShell";
import { jsonLd } from "@/lib/jsonld";
import { SITE_URL, SITE_NAME, OG_IMAGE_URL } from "@/lib/seo-config";

// Static page — re-render daily so content stays fresh between deploys.
export const revalidate = 86400;

// SEO Metadata for Experience page
export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: "Experience | Independent AI Project Work · Open to Placements",
  description: `Experience of ${SITE_NAME}: AI Engineer Intern at IIT Ropar's VLED Lab (Ajrasakha), Core Member and Head of Media at the Yantra IoT Club (REVA University), plus self-directed work building offline-first LLM and agentic AI systems (AEGIS, ArchAgent, AquaSentinel). Open to AI/ML and SDE internships and 2027 roles.`,
  keywords: [
    `${SITE_NAME} Experience`,
    "AI / ML Engineer",
    "AI Engineer Bengaluru",
    "Agentic Systems",
    "Autonomous AI Agent",
    "LangGraph",
    "Large Language Models",
    "Prompt Engineering",
    "Machine Learning Projects",
    "AI Internship",
    "University Placements",
    "B.Tech AIML",
    "REVA University",
  ],
  authors: [{ name: SITE_NAME, url: SITE_URL }],
  creator: SITE_NAME,
  publisher: SITE_NAME,
  openGraph: {
    title: "Experience | Independent AI Project Work · Open to Placements",
    description:
      "AI Engineer Intern at IIT Ropar's VLED Lab plus independent AI/ML project work. Open to AI/ML and SDE internships and 2027 roles.",
    type: "profile",
    url: `${SITE_URL}/experience`,
    siteName: `${SITE_NAME} - Developer Portfolio`,
    locale: "en_IN",
    images: [
      {
        url: OG_IMAGE_URL,
        width: 1200,
        height: 630,
        alt: `${SITE_NAME} — AI / ML Engineer experience`,
        type: "image/jpeg",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Experience | Independent AI Project Work · Open to Placements",
    description:
      "AI Engineer Intern at IIT Ropar's VLED Lab plus independent AI/ML project work. Open to AI/ML and SDE internships and 2027 roles.",
    images: [OG_IMAGE_URL],
  },
  robots: {
    index: true,
    follow: true,
    nocache: false,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
  alternates: {
    canonical: `${SITE_URL}/experience`,
    languages: {
      en: `${SITE_URL}/experience`,
    },
  },
  category: "Technology",
  classification: "Professional Experience",
};

function buildStructuredData() {
  const personSchema = {
    "@context": "https://schema.org",
    "@type": "Person",
    "@id": `${SITE_URL}/#person`,
    name: SITE_NAME,
    url: SITE_URL,
    mainEntityOfPage: `${SITE_URL}/experience`,
    image: OG_IMAGE_URL,
    jobTitle: "AI / ML Engineer",
    seeks: {
      "@type": "Demand",
      name: "AI Engineering internships and university placements",
    },
    address: {
      "@type": "PostalAddress",
      addressLocality: "Bengaluru",
      addressRegion: "Karnataka",
      addressCountry: "IN",
    },
  };

  const breadcrumbSchema = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    "@id": `${SITE_URL}/experience#breadcrumb`,
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: SITE_URL },
      {
        "@type": "ListItem",
        position: 2,
        name: "Experience",
        item: `${SITE_URL}/experience`,
      },
    ],
  };

  return { personSchema, breadcrumbSchema };
}

export default function Experience() {
  const { personSchema, breadcrumbSchema } = buildStructuredData();

  return (
    <>
      <PageShell current="/experience">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: jsonLd(personSchema) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: jsonLd(breadcrumbSchema) }}
      />

      <section
        id="experience-section"
        aria-labelledby="experience-heading"
        itemScope
        itemType="https://schema.org/ItemList"
      >
        <div lang="en">
          <header>
            <h1 id="experience-heading" itemProp="name">
              Experience
            </h1>
            <p>
              Previously an AI Engineer Intern at IIT Ropar&apos;s VLED Lab, plus
              independent project work as an AI/ML Engineer — building agentic AI
              systems and machine learning web applications. Open to AI/ML and
              SDE internships and 2027 roles.
            </p>
          </header>

          <div>
            {/* AI Engineer Intern — VLED Lab, IIT Ropar (past role) */}
            <article aria-labelledby="iit-ropar-heading">
              <header>
                <h2 id="iit-ropar-heading">AI Engineer Intern</h2>
                <p>
                  <strong>
                    VLED Lab (Vicharanashala Lab for Education Design), IIT Ropar
                    · Aug 2026 – Nov 2026
                  </strong>{" "}
                  · Remote · Project: Ajrasakha
                </p>
              </header>
              <ul itemProp="description">
                <li>
                  <strong>Worked on Ajrasakha</strong> — an open-source assistant
                  that answers farmers&apos; questions in their own language. The
                  project answers in three steps: expert-verified answers first,
                  then its Package of Practices database, and a local LLM only as
                  a fallback.
                </li>
                <li>
                  <strong>Traced an expert-queue bug</strong> — three of the four
                  main expert screens showed &ldquo;No questions&rdquo; when the
                  server had actually failed, so experts would think their queue
                  was empty. Documented the cause, a fix in four files and a test
                  plan (
                  <a
                    href="https://github.com/vicharanashala/ajrasakha/issues/1544"
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    issue #1544 on GitHub
                  </a>
                  ).
                </li>
                <li>
                  <strong>Audited motion accessibility</strong> — 434 animation
                  uses across 165 files ignored the system&apos;s &ldquo;reduce
                  motion&rdquo; setting. Proposed a small global fix that keeps
                  loading spinners working (
                  <a
                    href="https://github.com/vicharanashala/ajrasakha/issues/1545"
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    issue #1545 on GitHub
                  </a>
                  ).
                </li>
                <li>
                  <strong>Selected through a competitive evaluation.</strong> Both
                  items above are documented proposals and were still open when
                  last checked; no code of mine has been merged there.
                </li>
              </ul>
            </article>

            {/* Independent project work */}
            <article aria-labelledby="independent-heading">
              <header>
                <h2 id="independent-heading">Independent Project Work</h2>
                <p>
                  <strong>Self-directed · Ongoing</strong> · Bengaluru,
                  Karnataka, India
                </p>
              </header>

              {/* ArchAgent */}
              <section aria-labelledby="archagent-heading">
                <h3 id="archagent-heading">
                  ArchAgent — AI Architectural Design Platform · Apr – Jun 2026
                </h3>
                <ul itemProp="description">
                  <li>
                    Built an AI platform that turns text design briefs into 3D
                    renders, panoramic views and itemised cost estimates through
                    a 4-stage Google Gemini prompt-chaining pipeline.
                  </li>
                  <li>
                    Combined two AI models — Gemini for design reasoning and
                    Hugging Face FLUX for images — with an interactive Three.js
                    3D viewer, plus Supabase login and project storage.
                  </li>
                  <li>
                    Fixed inaccurate cost estimates (LLM hallucinations) using
                    few-shot prompting with real INR price examples, and added
                    1-click PDF report export with jsPDF.
                  </li>
                </ul>
              </section>

              {/* AI Travel Planner */}
              <section aria-labelledby="travel-heading">
                <h3 id="travel-heading">AI Travel Planner · Jun 2026</h3>
                <ul itemProp="description">
                  <li>
                    Generated personalised, day-by-day itineraries from three
                    inputs — destination, budget and preferences — using
                    structured JSON prompts with Google Gemini.
                  </li>
                  <li>
                    Integrated 4 Google services (Gemini, OAuth, Places API,
                    Firebase Firestore) for secure sign-in, live location data
                    and trips saved across sessions.
                  </li>
                </ul>
              </section>

              {/* AI Finance Assistant */}
              <section aria-labelledby="finance-heading">
                <h3 id="finance-heading">AI Finance Assistant · 2026</h3>
                <ul itemProp="description">
                  <li>
                    Built a personal-finance assistant on Next.js with 3 modules
                    (dashboard, portfolio, transactions) that answers finance
                    questions using prompt-engineered LLM responses.
                  </li>
                  <li>
                    Designed a relational Prisma database with 5+ models served
                    through dedicated REST endpoints, with Inngest serverless
                    functions running background jobs.
                  </li>
                </ul>
              </section>
            </article>

            {/* Leadership — Yantra IoT Club */}
            <article aria-labelledby="yantra-heading">
              <header>
                <h2 id="yantra-heading">Core Member &amp; Head of Media</h2>
                <p>
                  <strong>Yantra IoT Club, REVA University · 2025</strong> ·
                  Bengaluru, Karnataka, India
                </p>
              </header>
              <ul>
                <li>
                  Led media and outreach for the club, running promotional
                  campaigns for 2 robotics events — ROBONEMESIS microcontroller
                  training and a Follow Bot Competition — that drew 17K+
                  combined views.
                </li>
                <li>
                  Coordinated technical workshops and career panels with
                  professionals from Amazon and Google, reaching 100+ students
                  across university events.
                </li>
              </ul>
            </article>

            {/* Open to opportunities */}
            <article aria-labelledby="opportunities-heading">
              <header>
                <h2 id="opportunities-heading">Open to Opportunities</h2>
                <p>
                  <strong>Internships · University placements</strong> · B.Tech
                  AI &amp; ML, REVA University
                </p>
              </header>

              <ul itemProp="description">
                <li>
                  Seeking roles in AI engineering — building and deploying
                  applications powered by LLMs and agentic systems.
                </li>
                <li>
                  Comfortable across the stack that matters for applied AI:
                  Python, machine learning, prompt engineering, and Linux.
                </li>
              </ul>
            </article>
          </div>
        </div>
      </section>
      </PageShell>
    </>
  );
}
