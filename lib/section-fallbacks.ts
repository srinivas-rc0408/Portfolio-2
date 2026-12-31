/**
 * Canonical content for the CMS-backed sections.
 *
 * Single source of truth, used two ways:
 *   1. lib/db.ts seeds a fresh database from this.
 *   2. components/TerminalComp/CmsSection.tsx falls back to this when the CMS
 *      returns nothing — a cold/unreachable DB, or /api/bootstrap still in
 *      flight. Without it those sections rendered "no public entries yet",
 *      which reads as broken rather than as empty.
 *
 * Client-safe on purpose (no "server-only"): both the server seed and the
 * browser import it, which is what keeps the two copies from drifting.
 */

export interface SectionEntry {
  title: string;
  description: string;
  date?: string;
  link?: string;
  /** Credential / certificate ID, shown in the certificate viewer. */
  credentialId?: string;
}

/** The combined, verifiable certificate pack (all scans in one PDF). */
export const CERTIFICATES_PDF = "/certificates/srinivas-rc-certificates.pdf";

// Newest first. Dates and credential IDs transcribed from the certificate
// scans in CERTIFICATES_PDF, so the site matches the verifiable documents.
export const CERTIFICATES: SectionEntry[] = [
  {
    title: "Deep Learning — 12-Week Academic Programme (Proctored)",
    description: "IIT Ropar / NPTEL",
    date: "2026",
  },
  {
    title: "Artificial Intelligence: Foundations and Algorithms",
    description: "IIT Delhi / NPTEL",
    date: "2026",
  },
  {
    title: "AI for Scientific Research (4-Course Specialisation)",
    description: "Coursera — LearnQuest",
    date: "2026",
    link: "https://coursera.org/verify/specialization/Y6S3PA5HHGA8",
  },
  {
    title: "Copado AI Certification",
    description: "Copado — Copado Certified (Salesforce DevOps)",
    date: "July 2026",
    credentialId: "074453",
  },
  {
    title: "MLOps Zero to Hero",
    description: "Udemy — 12.5 hours, instructor Abhishek Veeramalla",
    date: "March 2026",
    credentialId: "UC-6a75c9fb-585d-4de8-aae4-100f48720ec4",
  },
  {
    title: "Computer Networking by The New Boston",
    description: "Cursa — 4h 01m",
    date: "November 2025",
    credentialId: "u5292829",
  },
  {
    title: "Software Engineering Fundamentals",
    description: "Microsoft",
    date: "2025",
  },
  {
    title: "Innovation and Technology Bootcamp",
    description: "REVA NEST Incubation Centre — startup foundations and product development",
    date: "2025",
  },
  {
    title: "Prompt Engineering Certification",
    description: "Infosys Springboard",
    date: "2025",
  },
  {
    title: "LLM-Driven AI Engineering Bootcamp",
    description: "REVA Academy for Corporate Excellence, REVA University",
    date: "March 2024",
    credentialId: "LDAIE/W24-523",
  },
  {
    title: "Machine Learning Certification",
    description: "Rinex Organization, NSDC / Skill India — Grade: A+",
    date: "November 2023",
    credentialId: "ML23-RNC0-1124",
  },
];

export const EDUCATION: SectionEntry[] = [
  {
    title: "B.Tech — Artificial Intelligence and Machine Learning",
    description: "REVA University, Bengaluru. CGPA: 8.0/10.",
    date: "2023 – 2027",
  },
  {
    title: "PUC (PCMB)",
    description: "MES College of Arts, Science & Commerce, Bengaluru. 82.5%.",
    date: "2023",
  },
  {
    title: "ICSE — Class X",
    description: "Mount Senoria School, Bengaluru. 88.8%.",
    date: "2021",
  },
];

export const EXPERIENCE: SectionEntry[] = [
  {
    title: "AI Engineer Intern — VLED Lab (Vicharanashala Lab for Education Design), IIT Ropar",
    description:
      "Project: Ajrasakha — React, TypeScript, TanStack Query, Tailwind CSS, Framer Motion. Worked on Ajrasakha, an open-source assistant that answers farmers' questions in their own language; the project answers in three steps — expert-verified answers first, then its Package of Practices database, and a local LLM only as a fallback. Traced a bug where three of the four main expert screens showed \"No questions\" when the server had actually failed, so experts would think their queue was empty; documented the cause, a fix in four files and a test plan (issue #1544). Audited motion accessibility across the frontend: 434 animation uses in 165 files ignored the system's \"reduce motion\" setting, and proposed a small global fix that keeps loading spinners working (issue #1545). Selected through a competitive evaluation.",
    date: "Remote · Aug 2026 – Nov 2026",
  },
  {
    title: "Independent AI/ML Engineering — Self-Directed Projects",
    description:
      "Design, build, and ship full-stack AI products end to end — from a 4-stage Gemini prompt-chaining platform (ArchAgent) to a codebase migration agent and LLM-powered web apps, plus AEGIS, built with Team Alpha for Smart India Hackathon 2026. Work across Google Gemini, Hugging Face, FastAPI, PostgreSQL (Neon), Docker and Ollama, and keep exploring the open-source ecosystem on GitHub. Open to AI/ML internships and placements.",
    date: "Self-directed · 2025 – Present",
  },
  {
    title: "Core Member and Head of Media — Yantra IoT Club, REVA University",
    description:
      "Led media and outreach for the club, running promotional campaigns for 2 robotics events — ROBONEMESIS microcontroller training and a Follow Bot Competition — that drew 17K+ combined views. Coordinated technical workshops and career panels with professionals from Amazon and Google, reaching 100+ students across university events.",
    date: "2024 – 2025",
  },
];

export const ACHIEVEMENTS: SectionEntry[] = [
  {
    title: "Built the software for the first-prize team, INNOVEX 2026, RRCE Bengaluru",
    description:
      "Built the software for the student team that won first prize at INNOVEX 2026, RRCE Bengaluru. The robot and the prize are the team's; the web control room is mine.",
    date: "November 2026",
  },
  {
    title: "3rd Place — IoT Hackathon, REVA University",
    description:
      "Placed 3rd in a university IoT hackathon and competed in several more, building working prototypes in teams under tight deadlines.",
    date: "2025",
  },
];

export const CONNECT: SectionEntry[] = [
  {
    title: "Email",
    description: "srinivasrc0408@gmail.com",
    link: "mailto:srinivasrc0408@gmail.com",
  },
  {
    title: "GitHub",
    description: "github.com/srinivas-rc0408",
    link: "https://github.com/srinivas-rc0408",
  },
  {
    title: "LinkedIn",
    description: "linkedin.com/in/srinivas-r-c-169406294",
    link: "https://www.linkedin.com/in/srinivas-r-c-169406294",
  },
];

/** Fallback entries for a CMS section, or [] if that section has none. */
export function fallbackFor(section: string): SectionEntry[] {
  switch (section) {
    case "certificates":
      return CERTIFICATES;
    case "education":
      return EDUCATION;
    case "experience":
      return EXPERIENCE;
    case "achievements":
      return ACHIEVEMENTS;
    case "connect":
      return CONNECT;
    default:
      return [];
  }
}
