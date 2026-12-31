import { SITE_URL, OG_IMAGE_URL } from "@/lib/seo-config";
import PageShell from "@/components/PageShell";
import { jsonLd } from "@/lib/jsonld";
import { Metadata } from "next";
import Image from "next/image";
import { projects as seedProjects } from "@/lib/portfolio-data";
import { getPublicEntriesBySection, type DbCmsEntry } from "@/lib/db";

// Force dynamic rendering — admin edits (especially isPrivate toggles) must
// never be served from a stale SSR cache.
export const dynamic = "force-dynamic";

// Enhanced SEO Metadata
export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: "Projects | AI/ML Engineer Portfolio",
  description:
    "Projects by Srinivas R C: a codebase migration agent that upgrades Python code across a breaking API change and repairs its own mistakes; comb-llm, a 3.8B fine-tune tested against its own base model; AEGIS, an offline assistant for refinery safety documents; AquaSentinel, the control room for a prize-winning student robot; JobHunter, a job agent that cites its sources; and a fully offline Linux voice agent.",
  keywords: [
    "Software Developer Projects",
    "Developer Portfolio",
    "Autonomous AI Agent",
    "AI Finance Tracker",
    "Neural Network Projects",
    "React TypeScript Projects",
    "MongoDB Express Projects",
    "Machine Learning Projects",
    "Python Neural Network",
    "Web Development Portfolio",
    "Node.js Projects",
    "REST API Projects",
    "Software Developer Portfolio India",
    "Next.js Projects",
    "Open Source Projects",
    "GitHub Portfolio",
  ],
  authors: [{ name: "Srinivas R C", url: SITE_URL }],
  creator: "Srinivas R C",
  publisher: "Srinivas R C",
  openGraph: {
    title: "Projects | AI/ML Engineer Portfolio",
    description:
      "Portfolio showcasing web applications, AI projects, and machine learning implementations by Srinivas R C. Built with TypeScript, Python, and modern web technologies. All projects open-source on GitHub.",
    type: "website",
    url: `${SITE_URL}/projects`,
    siteName: "Srinivas R C — AI/ML Engineer",
    locale: "en_IN",
    images: [
      {
        url: OG_IMAGE_URL,
        width: 1200,
        height: 630,
        alt: "Srinivas R C — AI/ML Engineer Projects",
        type: "image/jpeg",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
        title: "Projects | AI/ML Engineer Portfolio",
    description:
      "Agentic AI systems and machine learning web applications by an AI/ML Engineer.",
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
    canonical: `${SITE_URL}/projects`,
    languages: {
      en: `${SITE_URL}/projects`,
    },
  },
  category: "Technology",
  classification: "Portfolio",
};


// Simplified SVG Icons
const GitHubIcon = () => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width="18"
    height="18"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <path d="M9 19c-5 1.5-5-2.5-7-3m14 6v-3.87a3.37 3.37 0 0 0-.94-2.61c3.14-.35 6.44-1.54 6.44-7A5.44 5.44 0 0 0 20 4.77 5.07 5.07 0 0 0 19.91 1S18.73.65 16 2.48a13.38 13.38 0 0 0-7 0C6.27.65 5.09 1 5.09 1A5.07 5.07 0 0 0 5 4.77a5.44 5.44 0 0 0-1.5 3.78c0 5.42 3.3 6.61 6.44 7A3.37 3.37 0 0 0 9 18.13V22"></path>
  </svg>
);

const ExternalLinkIcon = () => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width="18"
    height="18"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"></path>
    <polyline points="15 3 21 3 21 9"></polyline>
    <line x1="10" y1="14" x2="21" y2="3"></line>
  </svg>
);

const TerminalIcon = () => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width="16"
    height="16"
    viewBox="0 0 24 24"
    fill="currentColor"
    aria-hidden="true"
  >
    <path d="M3 3h18a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2zM3 7v12h18V7H3zm6.5 6l-2-2 2-2L8 7.5 5.5 10 8 12.5 9.5 11zm6 2h-3v-2h3v2z" />
  </svg>
);

/**
 * Map a CMS DB entry to a shape the template can render. Falls back to the
 * seed-data format so the page works whether items come from the DB or from
 * the static fallback.
 */
interface ProjectView {
  name: string;
  description: string;
  imageUrl: string;
  liveUrl: string;
  githubUrl: string;
  tech: string[];
  tier: "featured" | "more" | "archive";
  status: string;
  award?: string;
  caseStudy?: string;
}

/** cms_entry has no tier/status/award column — match the row back to the
 *  canonical array by title, exactly as the terminal view does. */
function byTitle(title: string) {
  return seedProjects.find((p) => p.name === title);
}

/** Short file name for a card: "aegis", never the whole slugified title. */
function projectSlug(name: string): string {
  return (
    name
      .split(/[\u2014\u2013:(]/)[0]
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "")
      .split("-")
      .filter(Boolean)
      .slice(0, 2)
      .join("-") || "project"
  );
}

function cmsEntryToProject(e: DbCmsEntry): ProjectView {
  const canon = byTitle(e.title);
  return {
    name: e.title,
    description: e.description,
    imageUrl: e.imageUrl || "",
    liveUrl: e.link || "#",
    githubUrl: e.githubUrl || "#",
    tech: e.tech,
    tier: canon?.tier ?? "more",
    status: canon?.status ?? "Prototype",
    award: canon?.award,
    caseStudy: canon?.caseStudy,
  };
}

// Breadcrumb Structured Data
const breadcrumbStructuredData = {
  "@context": "https://schema.org",
  "@type": "BreadcrumbList",
  itemListElement: [
    {
      "@type": "ListItem",
      position: 1,
      name: "Home",
      item: SITE_URL,
    },
    {
      "@type": "ListItem",
      position: 2,
      name: "Projects",
      item: `${SITE_URL}/projects`,
    },
  ],
};

/** One project card. Used for Featured and More work; the archive is a table. */
function ProjectCard({ project, index }: { project: ProjectView; index: number }) {
  const hasRepo = Boolean(project.githubUrl && project.githubUrl !== "#");
  return (
    <article
      aria-labelledby={`project-${index}-title`}
      itemScope
      itemType="https://schema.org/SoftwareSourceCode"
    >
      <div>
        <header>
          <div aria-hidden="true">
            <div></div>
            <div></div>
            <div></div>
          </div>
          <div>
            <span>{projectSlug(project.name)}</span>
          </div>
        </header>

        {/* A screenshot only when a real one exists — otherwise a text card,
            never a broken image and never the logo as a stand-in. */}
        {/* A screenshot only when a real one exists. With none, render
            nothing at all — an empty box that just repeats the project name
            is noise, and the title is already the heading below. */}
        {project.imageUrl ? (
          <div style={{ position: "relative", width: "100%", height: "260px", overflow: "hidden" }}>
            <Image
              src={project.imageUrl}
              alt={`Screenshot of ${project.name}`}
              fill
              sizes="(max-width: 860px) 100vw, 50vw"
              style={{ objectFit: "cover" }}
              priority={index < 2}
            />
          </div>
        ) : null}

        <div>
          <div>
            <h3 id={`project-${index}-title`} itemProp="name">
              {project.name}
            </h3>
            <p>
              <span>{project.status}</span>
              {project.award ? <strong> · {project.award}</strong> : null}
            </p>
          </div>

          <div role="list" aria-label="Technologies used">
            {project.tech.map((tech) => (
              <span key={tech} role="listitem" itemProp="programmingLanguage">
                {tech}
              </span>
            ))}
          </div>

          <p itemProp="description">{project.description}</p>

          {hasRepo ? (
            <div
              data-clone-cmd={`git clone ${project.githubUrl}.git`}
              role="button"
              tabIndex={0}
              aria-label={`Copy git clone command for ${project.name}`}
              style={{
                marginTop: "12px", padding: "10px 12px",
                border: "1px solid rgba(var(--theme-accent-rgb), 0.25)", borderRadius: "8px",
                fontFamily: "var(--font-mono)", cursor: "pointer", userSelect: "none",
                display: "flex", gap: "8px", alignItems: "center", flexWrap: "wrap",
              }}
            >
              <span style={{ color: "var(--accent)" }} aria-hidden="true">$</span>
              <span style={{ color: "#9ca3af" }}>git clone</span>
              <span style={{ color: "var(--theme-accent)", wordBreak: "break-all", flex: "1 1 auto" }}>
                {project.githubUrl}.git
              </span>
              <span data-copy-label style={{ color: "rgba(229,231,235,0.8)", fontSize: "12px", whiteSpace: "nowrap" }}>
                Click to copy
              </span>
            </div>
          ) : (
            <p style={{ marginTop: "12px", color: "rgba(229,231,235,0.7)" }}>Code not public</p>
          )}

          <footer>
            <nav aria-label="Project links">
              {project.caseStudy && (
                <a href={project.caseStudy} aria-label={`Read the ${project.name} case study`}>
                  <span style={{ display: "inline-flex", alignItems: "center", gap: "6px" }}>
                    <span aria-hidden>▸</span>
                    <span>case study</span>
                  </span>
                </a>
              )}
              {project.liveUrl && project.liveUrl !== "#" && (
                <a href={project.liveUrl} target="_blank" rel="noopener noreferrer"
                   aria-label={`View ${project.name} live demo`} itemProp="url">
                  <ExternalLinkIcon />
                  <span>live</span>
                </a>
              )}
              {hasRepo && (
                <a href={project.githubUrl} target="_blank" rel="noopener noreferrer"
                   aria-label={`View ${project.name} source code on GitHub`} itemProp="codeRepository">
                  {/* icon and label on one line */}
                  <span style={{ display: "inline-flex", alignItems: "center", gap: "6px" }}>
                    <GitHubIcon />
                    <span>code</span>
                  </span>
                </a>
              )}
            </nav>
          </footer>
        </div>
      </div>
    </article>
  );
}

// Main Server Component — queries the DB for PUBLIC items only.
// Falls back to seed data if the DB is unreachable (graceful degradation).
export default async function Projects() {
  let projectsData: ProjectView[];

  try {
    const dbEntries = await getPublicEntriesBySection("projects");
    projectsData = dbEntries.length > 0
      ? dbEntries.map(cmsEntryToProject)
      : seedProjects.map((p) => ({
          name: p.name,
          description: p.description,
          imageUrl: p.imageUrl,
          liveUrl: p.liveUrl,
          githubUrl: p.githubUrl,
          tech: p.tech,
          tier: p.tier,
          status: p.status,
          award: p.award,
          caseStudy: p.caseStudy,
        }));
  } catch {
    // DB unreachable — degrade to the static seed data so the page still renders.
    projectsData = seedProjects.map((p) => ({
      name: p.name,
      description: p.description,
      imageUrl: p.imageUrl,
      liveUrl: p.liveUrl,
      githubUrl: p.githubUrl,
      tech: p.tech,
      tier: p.tier,
      status: p.status,
      award: p.award,
      caseStudy: p.caseStudy,
    }));
  }

  // Enhanced JSON-LD — only includes PUBLIC projects (never leaks private items).
  const structuredData = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: "Software Development Projects Portfolio",
    description:
      "Portfolio of web applications, AI, and machine learning projects by Srinivas R C",
    author: {
      "@type": "Person",
      name: "Srinivas R C",
      url: SITE_URL,
    },
    itemListElement: projectsData.map((project, index) => ({
      "@type": "ListItem",
      position: index + 1,
      item: {
        "@type": "SoftwareApplication",
        name: project.name,
        description: project.description,
        applicationCategory: "WebApplication",
        operatingSystem: "Web Browser",
        offers: {
          "@type": "Offer",
          price: "0",
          priceCurrency: "USD",
        },
        url: project.liveUrl !== "#" ? project.liveUrl : project.githubUrl,
        codeRepository: project.githubUrl,
        programmingLanguage: project.tech,
        creator: {
          "@type": "Person",
          name: "Srinivas R C",
        },
      },
    })),
  };

  return (
    <>
      <PageShell current="/projects">
      {/* JSON-LD Structured Data */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: jsonLd(structuredData) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: jsonLd(breadcrumbStructuredData),
        }}
      />
      {/* Copy-to-clipboard for git clone blocks (server-rendered page) */}
      <script
        dangerouslySetInnerHTML={{
          __html: `
(() => {
  function copyText(text) {
    if (navigator.clipboard && window.isSecureContext) {
      return navigator.clipboard.writeText(text);
    }
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.style.position = 'fixed';
    ta.style.left = '-9999px';
    document.body.appendChild(ta);
    ta.focus();
    ta.select();
    try { document.execCommand('copy'); } finally { document.body.removeChild(ta); }
    return Promise.resolve();
  }

  document.addEventListener('click', async (e) => {
    const el = e.target && e.target.closest ? e.target.closest('[data-clone-cmd]') : null;
    if (!el) return;
    const cmd = el.getAttribute('data-clone-cmd');
    if (!cmd) return;
    try {
      await copyText(cmd);
      const label = el.querySelector('[data-copy-label]');
      if (label) {
        const prev = label.textContent;
        label.textContent = 'Copied!';
        setTimeout(() => { label.textContent = prev; }, 1200);
      }
    } catch {}
  });

  // Keyboard activation — the clone box is role="button" + focusable, so
  // Enter/Space must copy too (not just mouse clicks).
  document.addEventListener('keydown', (e) => {
    if (e.key !== 'Enter' && e.key !== ' ') return;
    const el = e.target && e.target.closest ? e.target.closest('[data-clone-cmd]') : null;
    if (!el) return;
    e.preventDefault();
    el.click();
  });
})();
          `.trim(),
        }}
      />

      <section
        id="projects-section"
        aria-labelledby="projects-heading"
        itemScope
        itemType="https://schema.org/ItemList"
      >
        <div lang="en">
          {/* Header */}
          <header>
            <TerminalIcon />
            <h1 id="projects-heading" itemProp="name">
              Projects
            </h1>
            <span>{projectsData.length} repos</span>
          </header>

          {/* Featured */}
          {projectsData.some((p) => p.tier === "featured") && (
          <section aria-labelledby="featured-heading">
            <h2 id="featured-heading">Featured</h2>
            <div>
              {projectsData
                .filter((p) => p.tier === "featured")
                .map((project, i) => (
                  <ProjectCard key={project.name} project={project} index={i} />
                ))}
            </div>
          </section>
          )}

          {/* More work */}
          {projectsData.some((p) => p.tier === "more") && (
          <section aria-labelledby="more-heading">
            <h2 id="more-heading">More work</h2>
            <div>
              {projectsData
                .filter((p) => p.tier === "more")
                .map((project, i) => (
                  <ProjectCard key={project.name} project={project} index={100 + i} />
                ))}
            </div>
          </section>
          )}

          {/* Archive — a compact table, deliberately no images */}
          {projectsData.some((p) => p.tier === "archive") && (
          <section aria-labelledby="archive-heading">
            <h2 id="archive-heading">Archive</h2>
            <table>
              <thead>
                <tr>
                  <th scope="col">Project</th>
                  <th scope="col">What it is</th>
                  <th scope="col">Code</th>
                </tr>
              </thead>
              <tbody>
                {projectsData
                  .filter((p) => p.tier === "archive")
                  .map((project) => (
                    <tr key={project.name}>
                      <th scope="row">{project.name}</th>
                      <td>
                        {project.description.length > 110
                          ? project.description.slice(0, 110).trimEnd() + "…"
                          : project.description}
                      </td>
                      <td>
                        {project.githubUrl && project.githubUrl !== "#" ? (
                          <a href={project.githubUrl} target="_blank" rel="noopener noreferrer">
                            GitHub
                          </a>
                        ) : (
                          "Not public"
                        )}
                      </td>
                    </tr>
                  ))}
              </tbody>
            </table>
          </section>
          )}

          {/* Summary footer */}
          <footer>
            <div>
              <span>Total projects: {projectsData.length}</span>
              <div>
                <div></div>
              </div>
            </div>
          </footer>
        </div>
      </section>
      </PageShell>
    </>
  );
}
