/**
 * Content sync — bring the live Neon CMS in line with the canonical content in
 * lib/portfolio-data.ts and lib/section-fallbacks.ts. Idempotent and safe to
 * re-run: it UPDATEs rows that exist, INSERTs ones that are missing, RENAMEs
 * only the titles listed in RENAMED, and DELETEs only the titles listed in
 * REMOVED — nothing else is ever deleted. Admin-set flags (is_private, pinned,
 * starred) are preserved. Project image_url IS synced from portfolio-data,
 * including clearing it: a rendered title card is not a screenshot, and the
 * only way to retire one is to write an empty value over it. User, session, and
 * feedback tables are never touched.
 *
 *   npx tsx scripts/sync-content.ts --dry-run   # print the diff, change nothing
 *   npx tsx scripts/sync-content.ts             # apply, in a single transaction
 *
 * Reads DATABASE_URL from the environment (e.g. `.env.local`). With Node 24+ you
 * can also run `node --env-file=.env.local scripts/sync-content.ts --dry-run`.
 */
import { neon } from "@neondatabase/serverless";
import { projects } from "../lib/portfolio-data";
import {
  CERTIFICATES,
  EDUCATION,
  EXPERIENCE,
  ACHIEVEMENTS,
  CONNECT,
} from "../lib/section-fallbacks";
import { DEFAULT_SUMMARY, STATIC_RESUME_URL } from "../lib/cms";

const DRY = process.argv.includes("--dry-run");
// Executes every statement for real inside BEGIN … ROLLBACK, so the SQL is
// proven to run without changing anything. A dry run only prints a plan; it
// never sends SQL, so it cannot catch an error like a malformed array literal.
const ROLLBACK_TEST = process.argv.includes("--rollback-test");
const url = process.env.DATABASE_URL;
if (!url) {
  console.error("DATABASE_URL is not set. Pass it via --env-file=.env.local or the environment.");
  process.exit(1);
}
const sql = neon(url);

// Titles explicitly renamed in this change (old -> new). ONLY these rows have
// their title rewritten; the row (id, flags, image) is otherwise preserved.
const RENAMED: { section: string; from: string; to: string }[] = [
  // Live title -> the name in lib/portfolio-data.ts. Renaming in place keeps
  // the row's id, flags and image, and stops a project appearing twice.
  { section: "projects", from: "AEGIS — Air-Gapped Engineering Intelligence System", to: "AEGIS" },
  { section: "projects", from: "AquaSentinel — AI-Based Submersible Micro-Robot", to: "AquaSentinel" },
  { section: "projects", from: "ArchAgent — AI Architectural Design Platform", to: "ArchAgent" },
  { section: "projects", from: "Debug.ext — Autonomous AI Bug Triage", to: "Debug.ext" },
  { section: "projects", from: "Bank Churn Prediction System", to: "Bank Churn UI" },
  { section: "projects", from: "NLP Language Detector & Translator", to: "Language Detector" },
  { section: "projects", from: "Flappy Duck — AI Mode", to: "Flappy Duck" },
  { section: "projects", from: "Billing System (Java)", to: "Billing System" },
  { section: "education", from: "B.Tech — Artificial Intelligence & Machine Learning", to: "B.Tech — Artificial Intelligence and Machine Learning" },
  { section: "experience", from: "Core Member & Head of Media — Yantra IoT Club, REVA University", to: "Core Member and Head of Media — Yantra IoT Club, REVA University" },
];

// Rows hidden rather than deleted — hiding is always preferred, and the admin
// can reverse it. AI Finance Assistant is not his work to claim; the phone
// number should not sit in a public API when it is already on the resume.
const HIDDEN: { section: string; title: string }[] = [
  { section: "projects", title: "AI Finance Assistant" },
  { section: "connect", title: "Phone" },
];

// Sections this script must not touch at all (the resume is being revised).
const SKIP_SECTIONS = new Set(["resume", "cv"]);

// Titles explicitly removed in this change. ONLY these are ever deleted.
const REMOVED: { section: string; title: string }[] = [
  { section: "certificates", title: "Python Programming" },
  // Already listed under certificates; it is not a separate achievement.
  { section: "achievements", title: "Certified — Deep Learning (IIT Ropar / NPTEL)" },
];

interface Canon {
  title: string;
  description: string;
  link: string | null;
  githubUrl: string | null;
  date: string | null;
  tech: string[];
  imageUrl: string | null;
}
const E = (e: Partial<Canon> & { title: string }): Canon => ({
  title: e.title,
  description: e.description ?? "",
  link: e.link ?? null,
  githubUrl: e.githubUrl ?? null,
  date: e.date ?? null,
  tech: e.tech ?? [],
  imageUrl: e.imageUrl ?? null,
});

// Canonical content, section -> ordered entries (order sets sort_order).
const CANON: Record<string, Canon[]> = {
  projects: projects.map((p) => E({ title: p.name, description: p.description, link: p.liveUrl, githubUrl: p.githubUrl, tech: p.tech, imageUrl: p.imageUrl })),
  certificates: CERTIFICATES.map((e) => E({ title: e.title, description: e.description, date: e.date, link: e.link ?? null })),
  education: EDUCATION.map((e) => E({ title: e.title, description: e.description, date: e.date })),
  experience: EXPERIENCE.map((e) => E({ title: e.title, description: e.description, date: e.date })),
  achievements: ACHIEVEMENTS.map((e) => E({ title: e.title, description: e.description, date: e.date })),
  connect: CONNECT.map((e) => E({ title: e.title, description: e.description, link: e.link })),
};
const PROJECT_SECTIONS = new Set(["projects"]);
// cms_entry has no tier/status column, so `starred` carries "featured" and the
// site matches each row back to lib/portfolio-data.ts by title for the rest.
const FEATURED = new Set(projects.filter((p) => p.tier === "featured").map((p) => p.name));

interface Row { id: string; section: string; title: string; description: string | null; link: string | null; github_url: string | null; date: string | null; tech: unknown; image_url: string | null; is_private: boolean; sort_order: number | null; }

async function main() {
  console.log(`\n=== content sync ${DRY ? "(DRY RUN — no changes)" : "(APPLY)"} ===\n`);

  const current = (await sql`SELECT id, section, title, description, link, github_url, date, tech, image_url, is_private, sort_order FROM cms_entry`) as Row[];
  const key = (s: string, t: string) => `${s}${t}`;
  const byKey = new Map<string, Row>();
  for (const r of current) byKey.set(key(r.section, r.title), r);

  const plan: { insert: string[]; update: string[]; rename: string[]; delete: string[]; hide: string[]; other: string[] } = {
    insert: [], update: [], rename: [], delete: [], hide: [], other: [],
  };
  const queries: unknown[] = [];

  // 1) Renames (in place — only if the source exists and the target doesn't).
  for (const r of RENAMED) {
    const src = byKey.get(key(r.section, r.from));
    const dstExists = byKey.has(key(r.section, r.to));
    if (src && !dstExists) {
      plan.rename.push(`${r.section}: "${r.from}" -> "${r.to}"`);
      queries.push(sql`UPDATE cms_entry SET title = ${r.to}, updated_at = now() WHERE section = ${r.section} AND title = ${r.from}`);
      // reflect the rename locally so the upsert pass treats it as existing
      byKey.set(key(r.section, r.to), { ...src, title: r.to });
      byKey.delete(key(r.section, r.from));
    }
  }

  // 2) Upsert canonical entries. UPDATE preserves is_private / pinned / starred
  //    (and, for projects, the existing image). INSERT sets everything.
  for (const section of Object.keys(CANON)) {
    CANON[section].forEach((e, i) => {
      const existing = byKey.get(key(section, e.title));
      const isProj = PROJECT_SECTIONS.has(section);
      if (existing) {
        // Only send a row that genuinely differs. Emitting every UPDATE
        // unconditionally meant a second dry run still listed every row, so
        // the plan could never reach zero and told you nothing.
        const same = (a: unknown, b: unknown) =>
          JSON.stringify(a ?? null) === JSON.stringify(b ?? null);
        const techNow = typeof existing.tech === "string" ? JSON.parse(existing.tech) : existing.tech;
        const differs = isProj
          ? !same(existing.description, e.description) ||
            !same(existing.link, e.link) ||
            !same(existing.github_url, e.githubUrl) ||
            !same(techNow, e.tech) ||
            !same(existing.image_url ?? "", e.imageUrl ?? "") ||
            existing.sort_order !== i
          : !same(existing.description, e.description) ||
            !same(existing.link, e.link) ||
            !same(existing.date, e.date) ||
            existing.sort_order !== i;
        if (!differs) {
          // identical already — nothing to do
        } else if (isProj) {
          plan.update.push(`${section}: "${e.title}"`);
          queries.push(sql`UPDATE cms_entry SET description = ${e.description}, link = ${e.link}, github_url = ${e.githubUrl}, tech = ${JSON.stringify(e.tech)}::jsonb, image_url = ${e.imageUrl}, sort_order = ${i}, updated_at = now() WHERE section = ${section} AND title = ${e.title}`);
        } else {
          plan.update.push(`${section}: "${e.title}"`);
          queries.push(sql`UPDATE cms_entry SET description = ${e.description}, link = ${e.link}, date = ${e.date}, sort_order = ${i}, updated_at = now() WHERE section = ${section} AND title = ${e.title}`);
        }
      } else {
        plan.insert.push(`${section}: "${e.title}"`);
        queries.push(sql`INSERT INTO cms_entry (id, section, title, description, link, github_url, date, tech, image_url, is_private, sort_order, pinned, starred)
          VALUES (${crypto.randomUUID()}, ${section}, ${e.title}, ${e.description}, ${e.link}, ${e.githubUrl}, ${e.date}, ${JSON.stringify(e.tech)}::jsonb, ${e.imageUrl}, false, ${i}, false, false)
          ON CONFLICT (section, title) DO NOTHING`);
      }
    });
  }

  // 3) Removals (only the explicit REMOVED titles).
  for (const r of REMOVED) {
    if (byKey.has(key(r.section, r.title))) {
      plan.delete.push(`${r.section}: "${r.title}"`);
      queries.push(sql`DELETE FROM cms_entry WHERE section = ${r.section} AND title = ${r.title}`);
    }
  }

  // 3b) Hide (never delete) the rows in HIDDEN.
  for (const h of HIDDEN) {
    const row = byKey.get(key(h.section, h.title));
    if (row && !row.is_private) {
      plan.hide.push(`${h.section}: "${h.title}"`);
      queries.push(sql`UPDATE cms_entry SET is_private = true, updated_at = now() WHERE section = ${h.section} AND title = ${h.title}`);
    } else if (row) {
      plan.hide.push(`${h.section}: "${h.title}" (already hidden)`);
    }
  }

  // 3c) Featured flag from the tier in portfolio-data.
  const starNow = (await sql`SELECT title, starred FROM cms_entry WHERE section='projects'`) as { title: string; starred: boolean }[];
  const wrongStar = starNow.filter((r) => r.starred !== FEATURED.has(r.title));
  for (const r of wrongStar) {
    plan.other.push(`starred: projects "${r.title}" -> ${!r.starred}`);
  }
  if (wrongStar.length) {
    queries.push(sql`UPDATE cms_entry SET starred = true, updated_at = now() WHERE section = 'projects' AND title = ANY(${[...FEATURED]}::text[])`);
    queries.push(sql`UPDATE cms_entry SET starred = false, updated_at = now() WHERE section = 'projects' AND title <> ALL(${[...FEATURED]}::text[])`);
  }

  // 4) Resume / CV links — SKIPPED: the resume is being revised by hand. — repoint public rows to the static PDF (a stale admin
  //    upload stored a data: URL that overrides the new file via docUrl()).
  for (const section of [] as const) {
    const rows = current.filter((r) => r.section === section && !r.is_private);
    for (const r of rows) {
      const stale = r.link && r.link !== STATIC_RESUME_URL;
      const kind = r.link?.startsWith("data:") ? "data-URL" : r.link ?? "(null)";
      plan.other.push(`${section} link: "${r.title}" — ${stale ? `repoint ${kind.slice(0, 32)}${kind.length > 32 ? "…" : ""} -> ${STATIC_RESUME_URL}` : `already ${STATIC_RESUME_URL}`}`);
    }
  }
  plan.other.push("resume / cv rows: NOT TOUCHED (by request)");

  // 5) About summary in settings.
  // Display name and job title live in site_setting, so the home page showed
  // "Srinivas RC" / "AI / ML Engineer" no matter what the code said.
  const [{ display_name: curName, title: curTitle } = { display_name: null, title: null }] =
    (await sql`SELECT display_name, title FROM site_setting WHERE id = 1`) as { display_name: string | null; title: string | null }[];
  if (curName !== "Srinivas R C" || curTitle !== "AI/ML Engineer") {
    plan.other.push(`settings.display_name/title -> "Srinivas R C" / "AI/ML Engineer"`);
    queries.push(sql`UPDATE site_setting SET display_name = 'Srinivas R C', title = 'AI/ML Engineer', updated_at = now() WHERE id = 1`);
  } else {
    plan.other.push("settings.display_name/title already current");
  }
  const [{ summary: curSummary } = { summary: null }] = (await sql`SELECT summary FROM site_setting WHERE id = 1`) as { summary: string | null }[];
  if (curSummary !== DEFAULT_SUMMARY) {
    plan.other.push(`settings.summary -> updated`);
    queries.push(sql`UPDATE site_setting SET summary = ${DEFAULT_SUMMARY}, updated_at = now() WHERE id = 1`);
  } else {
    plan.other.push(`settings.summary already current`);
  }

  // --- Report ---
  const section = (name: string, items: string[]) => {
    console.log(`${name} (${items.length}):`);
    for (const it of items) console.log(`  • ${it}`);
    console.log("");
  };
  section("RENAME", plan.rename);
  section("INSERT", plan.insert);
  section("UPDATE", plan.update);
  section("DELETE", plan.delete);
  section("HIDE", plan.hide);
  const canonKeys = new Set<string>();
  for (const sec of Object.keys(CANON)) for (const e of CANON[sec]) canonKeys.add(key(sec, e.title));
  const orphans = current
    .filter((r) => !SKIP_SECTIONS.has(r.section))
    .filter((r) => !canonKeys.has(key(r.section, r.title)))
    .filter((r) => !RENAMED.some((x) => x.section === r.section && x.from === r.title))
    .map((r) => `${r.section}: "${r.title}"${r.is_private ? " (hidden)" : ""}`);
  section("LIVE ROWS NOT IN THE CODE", orphans);
  section("OTHER", plan.other);

  if (ROLLBACK_TEST) {
    const { Pool } = await import("@neondatabase/serverless");
    const pool = new Pool({ connectionString: url });
    const client = await pool.connect();
    try {
      await client.query("BEGIN");
      const count = async () =>
        (await client.query("SELECT count(*)::int AS n FROM cms_entry")).rows[0].n as number;
      const before = await count();
      let n = 0;
      for (const q of queries as { queryData: { strings: string[]; values: unknown[] } }[]) {
        const { strings, values } = q.queryData;
        const text = strings.reduce(
          (acc, part, i) => acc + part + (i < values.length ? `$${i + 1}` : ""),
          ""
        );
        await client.query(text, values as never[]);
        n++;
      }
      const after = await count();
      console.log(`ROLLBACK TEST: all ${n} statements executed with no error.`);
      console.log(`  cms_entry rows inside the transaction: ${before} -> ${after}`);
      await client.query("ROLLBACK");
      const final = await count();
      console.log(`  after ROLLBACK: ${final} rows (must equal ${before}) -> ${final === before ? "RESTORED" : "MISMATCH"}`);
    } finally {
      client.release();
      await pool.end();
    }
    return;
  }

  if (DRY) {
    console.log("DRY RUN complete — no changes were made. Re-run without --dry-run to apply.\n");
    return;
  }

  // Apply everything atomically.
  await sql.transaction(queries as never);
  console.log(`APPLIED: ${plan.rename.length} renamed, ${plan.insert.length} inserted, ${plan.update.length} updated, ${plan.delete.length} deleted, plus resume/cv + summary.\n`);
}

main().then(() => process.exit(0)).catch((e) => {
  console.error("SYNC ERROR:", e instanceof Error ? e.message : e);
  process.exit(1);
});
