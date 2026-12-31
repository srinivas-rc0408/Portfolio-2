import type { Metadata } from "next";
import PageShell from "@/components/PageShell";
import { jsonLd } from "@/lib/jsonld";
import { SITE_URL, SITE_NAME, OG_IMAGE_URL } from "@/lib/seo-config";

export const revalidate = 86400;

const TITLE = "I fine-tuned a 3.8B model. Then I tested whether it helped.";
const SUMMARY =
  "I fine-tuned Phi-4-mini to turn plain commands into JSON plans for a terminal agent. A JSON schema took the base model from 26/41 to 36/41. My fine-tune added one more (37/41), which is not a measurable difference. I wrote the result up and now recommend the simpler setup.";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: `comb-llm — ${TITLE}`,
  description: SUMMARY,
  authors: [{ name: SITE_NAME, url: SITE_URL }],
  openGraph: {
    title: `comb-llm — ${TITLE}`,
    description: SUMMARY,
    type: "article",
    url: `${SITE_URL}/projects/comb-llm`,
    siteName: `${SITE_NAME} — Developer Portfolio`,
    locale: "en_IN",
    images: [{ url: OG_IMAGE_URL, width: 1200, height: 630, alt: `${SITE_NAME} — comb-llm case study` }],
  },
  twitter: {
    card: "summary_large_image",
    title: `comb-llm — ${TITLE}`,
    description: SUMMARY,
    images: [OG_IMAGE_URL],
  },
  alternates: { canonical: `${SITE_URL}/projects/comb-llm` },
  robots: { index: true, follow: true },
};

/** Every row recomputed from ablation.json; see the Results section. */
const ROWS = [
  { setup: "comb-llm, prompt only", right: "30/41 (73%)", fresh: "16/20", clean: "37/41", ms: "0.5 s", pct: 73 },
  { setup: "comb-llm + schema", right: "37/41 (90%)", fresh: "18/20", clean: "40/41", ms: "0.6 s", pct: 90 },
  { setup: "comb-llm + schema + cap", right: "37/41 (90%)", fresh: "18/20", clean: "41/41", ms: "0.6 s", pct: 90 },
  { setup: "base phi4-mini, prompt only", right: "26/41 (63%)", fresh: "13/20", clean: "0/41", ms: "0.4 s", pct: 63 },
  { setup: "base phi4-mini + schema", right: "36/41 (88%)", fresh: "18/20", clean: "41/41", ms: "0.7 s", pct: 88 },
  { setup: "base phi4-mini + schema + cap", right: "36/41 (88%)", fresh: "18/20", clean: "41/41", ms: "0.7 s", pct: 88 },
];

/** Grouped bars: "right action" for prompt-only vs + schema, both models.
 *  Plain inline SVG — no chart library. y starts at 0, every bar is labelled,
 *  and the whole thing has a text alternative below. */
function Chart() {
  const groups = [
    { label: "comb-llm", bars: [{ k: "prompt only", v: 73 }, { k: "+ schema", v: 90 }] },
    { label: "base phi4-mini", bars: [{ k: "prompt only", v: 63 }, { k: "+ schema", v: 88 }] },
  ];
  const W = 520, H = 260, PAD_L = 42, PAD_B = 52, PAD_T = 16;
  const plotH = H - PAD_B - PAD_T;
  const gw = (W - PAD_L - 16) / groups.length;
  return (
    <figure className="cs-figure">
      <svg viewBox={`0 0 ${W} ${H}`} role="img"
           aria-label="Right action, percent. comb-llm: prompt only 73 percent, plus schema 90 percent. Base phi4-mini: prompt only 63 percent, plus schema 88 percent."
           style={{ width: "100%", height: "auto" }}>
        {[0, 25, 50, 75, 100].map((t) => {
          const y = PAD_T + plotH - (t / 100) * plotH;
          return (
            <g key={t}>
              <line x1={PAD_L} x2={W - 8} y1={y} y2={y} stroke="currentColor" strokeOpacity="0.15" />
              <text x={PAD_L - 8} y={y + 4} textAnchor="end" fontSize="10" fill="currentColor" fillOpacity="0.6">{t}</text>
            </g>
          );
        })}
        {groups.map((g, gi) =>
          g.bars.map((b, bi) => {
            const bw = 54;
            const x = PAD_L + gi * gw + 22 + bi * (bw + 18);
            const h = (b.v / 100) * plotH;
            const y = PAD_T + plotH - h;
            return (
              <g key={g.label + b.k}>
                <rect x={x} y={y} width={bw} height={h} rx="3"
                      fill={bi === 0 ? "currentColor" : "var(--theme-accent)"}
                      fillOpacity={bi === 0 ? 0.35 : 1} />
                <text x={x + bw / 2} y={y - 5} textAnchor="middle" fontSize="11" fontWeight="700" fill="currentColor">{b.v}%</text>
                <text x={x + bw / 2} y={PAD_T + plotH + 14} textAnchor="middle" fontSize="9" fill="currentColor" fillOpacity="0.65">{b.k}</text>
              </g>
            );
          })
        )}
        {groups.map((g, gi) => (
          <text key={g.label} x={PAD_L + gi * gw + 80} y={H - 16} textAnchor="middle" fontSize="11" fontWeight="700" fill="currentColor">{g.label}</text>
        ))}
      </svg>
      <figcaption>
        Right action, as a percentage of 41 prompts. The schema lifts both
        models; the gap between the two models with a schema on is 37/41
        against 36/41.
      </figcaption>
    </figure>
  );
}

export default function CombLlmCaseStudy() {
  const schema = {
    "@context": "https://schema.org",
    "@type": "TechArticle",
    headline: TITLE,
    description: SUMMARY,
    author: { "@type": "Person", name: SITE_NAME, url: SITE_URL },
    mainEntityOfPage: `${SITE_URL}/projects/comb-llm`,
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(schema) }} />
      <PageShell current="/projects">
        <article className="case-study" lang="en">
          <header>
            <h1>{TITLE}</h1>
            <p>{SUMMARY}</p>
          </header>

          <h2>Goal</h2>
          <p>
            Turn a plain command into one JSON action, on a 4&nbsp;GB laptop
            GPU, offline.
          </p>

          <h2>What I built</h2>
          <p>
            A QLoRA fine-tune of Microsoft Phi-4-mini (3.8B) with Unsloth on a
            free Colab T4, on 141 hand-shaped examples. Merged, converted to
            GGUF, quantised to Q4_K_M (about 2.5&nbsp;GB) and served with
            Ollama.
          </p>

          <h2>The test</h2>
          <p>
            41 prompts, 6 setups, temperature 0, one seed, on an RTX 3050 Ti
            with 4&nbsp;GB. 21 of the prompts had also been used while tuning
            the system prompt and the schema. 20 were fresh.
          </p>

          <h2>Results</h2>
          <Chart />
          <div className="cs-scroll">
            <table>
              <thead>
                <tr>
                  <th scope="col">Setup</th>
                  <th scope="col">Right action</th>
                  <th scope="col">Fresh prompts only</th>
                  <th scope="col">Clean JSON</th>
                  <th scope="col">Median time</th>
                </tr>
              </thead>
              <tbody>
                {ROWS.map((r) => (
                  <tr key={r.setup}>
                    <th scope="row">{r.setup}</th>
                    <td>{r.right}</td>
                    <td>{r.fresh}</td>
                    <td>{r.clean}</td>
                    <td>{r.ms}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <h2>What I learned</h2>
          <ul>
            <li>
              Without a schema, the fine-tune did teach the format: 37 of 41
              clean JSON replies, against 0 of 41 for the base model.
            </li>
            <li>
              Adding a schema gave a clear gain to both models: 10 more correct
              and none lost for the base (p&nbsp;=&nbsp;0.002), 7 more and none
              lost for comb-llm (p&nbsp;=&nbsp;0.016).
            </li>
            <li>
              With the schema on, the fine-tune made no measurable difference:
              3 prompts better, 2 worse (p&nbsp;=&nbsp;1.0).
            </li>
            <li>
              So the simpler setup is my recommendation: base model + schema + a
              200-character cap + a rule-based safety gate. That is a
              recommended next step — I have not switched to it yet.
            </li>
          </ul>

          <h2>Where it still fails</h2>
          <ul>
            <li>
              &ldquo;Right action&rdquo; does not check the plan. On 10
              multi-step prompts read by hand, the full plan was right in 1 for
              comb-llm and 5 for the base model. That is too few to be
              conclusive.
            </li>
            <li>
              A common error: the plan says &ldquo;parallel&rdquo; but the
              agents still depend on each other.
            </li>
            <li>
              The safety gate stopped 12 of 12 destructive prompts here, but it
              was tuned on them.
            </li>
            <li>
              The model&apos;s own &ldquo;safer alternative&rdquo; is never run
              automatically. It once proposed{" "}
              <code>git reset --hard HEAD~1</code> and{" "}
              <code>rm -rf /staging</code>.
            </li>
          </ul>

          <h2>Next</h2>
          <p>
            No retraining until the training data has correct plans for several
            agents.
          </p>

          <p>
            <a href="/projects">← Back to projects</a>
          </p>
        </article>
      </PageShell>
    </>
  );
}
