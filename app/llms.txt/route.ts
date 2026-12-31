import { NextResponse } from "next/server";
import { SITE_URL, SITE_NAME } from "@/lib/seo-config";
import { CONTACT_EMAIL, projects } from "@/lib/portfolio-data";


/**
 * The project list is derived from lib/portfolio-data.ts — the same array the
 * site renders — so llms.txt can never drift from the cards again.
 * Featured first, then More work; the archive is left out to keep this short.
 */
const PROJECT_LINES = projects
  .filter((p) => p.tier !== "archive")
  .map((p) => {
    const links = [
      p.githubUrl ? `Code: ${p.githubUrl}` : "Code: not public",
      p.liveUrl && p.liveUrl !== "#" ? `Live: ${p.liveUrl}` : null,
    ]
      .filter(Boolean)
      .join(". ");
    const award = p.award ? ` ${p.award}.` : "";
    return `Project: ${p.name} - ${p.description}${award} ${links}. (${p.tech.join(", ")})`;
  });

export const dynamic = "force-static";

export async function GET() {
  const content = [
    "# llms.txt",
    "",
    `Site: ${SITE_URL}`,
    `Author: ${SITE_NAME}`,
    "Title: AI / ML Engineer Portfolio",
    "Summary: Portfolio covering AI engineering projects, skills, and contact details.",
    "User-agent: *",
    "Allow: /",
    "Disallow: /api/",
    "Disallow: /.next/",
    "",
    "# Canonical pages",
    `URL: ${SITE_URL}/`,
    `URL: ${SITE_URL}/about`,
    `URL: ${SITE_URL}/projects`,
    `URL: ${SITE_URL}/skills`,
    `URL: ${SITE_URL}/experience`,
    `URL: ${SITE_URL}/contact`,
    "",
    "# Preferred sources and attribution",
    `Attribution: Please credit "${SITE_NAME}" with a link to ${SITE_URL} or https://github.com/srinivas-rc0408`,
    "",
    "# Project highlights",
    ...PROJECT_LINES,
    "",
    "# Core technical profile",
    "Skills: Python, Java, TypeScript, Deep Learning, NLP, Computer Vision, Agentic AI, LLMs, RAG, LangGraph, Hybrid Retrieval (FAISS, BM25), Ollama, Google Gemini, FastAPI, React, Next.js, Docker, PostgreSQL, Linux (Arch, CachyOS, Fedora, Pop!_OS).",
    "Current status: B.Tech Artificial Intelligence and Machine Learning undergraduate (REVA University, 2027). Previously an AI Engineer Intern at IIT Ropar's VLED Lab (Aug-Nov 2026). Open to AI/ML and SDE internships and 2027 roles.",
    "",
    "# Rate limits and caching suggestions",
    "Crawl-delay: 2",
    "Cache-max-age: 86400",
    "",
    "# Contact",
    `Contact: mailto:${CONTACT_EMAIL}`,
    "",
    "# Discovery",
    `Robots: ${SITE_URL}/robots.txt`,
    `Sitemap: ${SITE_URL}/sitemap.xml`,
  ].join("\n");

  return new NextResponse(content, {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "public, max-age=3600, s-maxage=3600",
    },
  });
}
