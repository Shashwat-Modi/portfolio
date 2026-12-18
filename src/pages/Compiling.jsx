import { Link } from "react-router-dom";
import { compilingPageData } from "../data/contentData";

/**
 * The site's "Still Compiling…" placeholder. Optional props (used by notebook entries):
 * `title` names what is being compiled; `backTo` + `backLabel` add a quiet link back.
 * With no props it renders exactly as before.
 */
export default function Compiling({ title, backTo, backLabel = "Back" }) {
  return (
    <section className="mx-auto flex min-h-[60vh] max-w-3xl flex-col items-center justify-center px-6 py-24 text-center">
      {title && <p className="mb-4 font-label text-xs uppercase tracking-[0.2em] text-dark-night/55">{title}</p>}
      <h1 className="font-serif text-3xl text-dark-night sm:text-4xl">{compilingPageData.heading}</h1>
      <p className="mt-6 text-base leading-relaxed text-dark-night/70">{compilingPageData.message}</p>
      {backTo && (
        <Link
          to={backTo}
          className="mt-10 inline-block border-b border-dark-night/30 pb-0.5 font-serif text-base italic text-dark-night transition-colors duration-200 hover:border-dark-night"
        >
          ← {backLabel}
        </Link>
      )}
    </section>
  );
}
