import Link from "next/link";
import { ArrowLeft } from "lucide-react";

/**
 * Shared chrome for the five standalone SEO pages (/about, /projects, /skills,
 * /experience, /contact).
 *
 * Those pages are indexable landing points — a visitor from Google or a shared
 * link arrives here, not at the terminal — but their markup carried no styling
 * at all, so they rendered as raw stacked text. This shell supplies the layout
 * (a ~70ch measure, readable type, a nav between the pages and a footer) and
 * `globals.css` styles the pages' existing semantic HTML underneath `.page-
 * shell`, so each page keeps its own content and schema markup unchanged.
 *
 * It also replaces the old fixed BackToHome button on these pages: that button
 * floated over the page title at the top-left. "home" is the first nav item
 * here, in the normal flow, so nothing is ever covered.
 */

const NAV = [
  { href: "/about", label: "about" },
  { href: "/projects", label: "projects" },
  { href: "/skills", label: "skills" },
  { href: "/experience", label: "experience" },
  { href: "/contact", label: "contact" },
] as const;

export default function PageShell({
  current,
  children,
}: {
  /** Href of the page being rendered, so its nav item is marked current. */
  current: (typeof NAV)[number]["href"];
  children: React.ReactNode;
}) {
  return (
    // data-page scopes page-specific CSS. Without it the project-card rules
    // (grid, bordered card, icon rows) matched any page with the same generic
    // shape, which is what made /about overlap its own text and draw empty
    // boxes around Education and "What I'm Doing".
    <div className="page-shell" data-page={current}>
      <nav className="page-nav" aria-label="Site sections">
        <Link href="/" className="page-nav-home">
          <ArrowLeft size={15} aria-hidden />
          <span>home</span>
        </Link>
        <ul>
          {NAV.map(({ href, label }) => (
            <li key={href}>
              <Link
                href={href}
                aria-current={href === current ? "page" : undefined}
              >
                {label}
              </Link>
            </li>
          ))}
        </ul>
      </nav>

      <main className="page-main">{children}</main>

      <footer className="page-foot">
        <p>
          Srinivas R C — AI/ML Engineer, Bengaluru.{" "}
          <Link href="/">Open the terminal portfolio</Link>
        </p>
      </footer>
    </div>
  );
}
