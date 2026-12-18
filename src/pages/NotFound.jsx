import { Link, useLocation } from "react-router-dom";

const ROUTES = [
  { to: "/", label: "Home" },
  { to: "/projects", label: "Projects" },
  { to: "/notebook", label: "Notebook" },
  { to: "/library", label: "Library" },
];

/**
 * 404: any address the site doesn't know, plus unknown book / play / notebook slugs.
 * Styled like a row missing from the ledger, on the notebook's dot-grid page.
 */
export default function NotFound() {
  const { pathname } = useLocation();
  return (
    <section className="notebook-grid flex min-h-[65vh] items-center px-6 py-20 md:px-10">
      <div className="mx-auto w-full max-w-[640px]">
        <p className="font-mono text-sm text-dark-night/50">404</p>
        <h1 className="mt-3 font-['Cormorant_Garamond',serif] text-4xl font-semibold text-dark-night md:text-5xl">This page isn&rsquo;t in the ledger.</h1>
        <p className="mt-4 font-serif text-base italic leading-relaxed text-dark-night/70">
          Nothing is filed under <span className="break-all font-mono text-[0.9em] not-italic text-dark-night/80">{pathname}</span>. The link may be
          mistyped, or the page has moved.
        </p>
        <nav aria-label="Where to next" className="mt-10 border-t border-dark-night/15">
          {ROUTES.map((r) => (
            <Link
              key={r.to}
              to={r.to}
              className="notebook-row group flex items-baseline justify-between border-b border-dark-night/15 py-3.5 font-serif text-lg text-charcoal"
            >
              {r.label}
              <span className="notebook-arrow text-dark-night/60" aria-hidden="true">
                →
              </span>
            </Link>
          ))}
        </nav>
      </div>
    </section>
  );
}
