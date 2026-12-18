import { Link, useParams } from "react-router-dom";
import Compiling from "./Compiling";
import { NOTEBOOK, STATUS_LABEL, getNotebookEntry } from "../data/notebook";

const mono = "font-mono";

/** Date, read time and tags, only for the fields that are filled in. */
function Meta({ entry }) {
  const bits = [
    entry.date && new Date(entry.date).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" }),
    entry.readTime,
    ...(entry.tags ?? []),
  ].filter(Boolean);
  if (!bits.length) return null;
  return <p className={`mt-1 ${mono} text-[0.72rem] text-dark-night/55`}>{bits.join(" · ")}</p>;
}

export default function Notebook() {
  return (
    <section className="notebook-grid min-h-[70vh] px-6 py-16 md:px-10 md:py-20">
      <div className="mx-auto max-w-[820px]">
        <header className="flex flex-wrap items-end justify-between gap-x-8 gap-y-2">
          <div>
            <h1 className="font-['Cormorant_Garamond',serif] text-4xl font-semibold text-dark-night md:text-5xl">Notebook</h1>
            <p className="mt-2 font-serif text-base italic text-dark-night/70">Essays, write-ups, and working notes across stats and data science.</p>
          </div>
          <span className={`${mono} text-xs text-dark-night/45`} aria-hidden="true">
            index · in progress
          </span>
        </header>

        <ol className="mt-12 list-none border-t border-dark-night/15 p-0">
          {NOTEBOOK.map((entry) => (
            <li key={entry.slug} className="border-b border-dark-night/15">
              <Link
                to={`/notebook/${entry.slug}`}
                className="notebook-row group flex items-baseline gap-5 py-5 text-charcoal focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-charcoal sm:gap-8 sm:py-6"
              >
                <span className={`${mono} w-6 shrink-0 text-sm text-dark-night/50`}>{entry.index}</span>
                <span className="min-w-0 flex-1">
                  <span className="block font-['Cormorant_Garamond',serif] text-2xl font-semibold leading-tight text-dark-night sm:text-[1.7rem]">
                    {entry.title}
                  </span>
                  {entry.subtitle && <span className="mt-1 block font-serif text-sm italic text-dark-night/65">{entry.subtitle}</span>}
                  <Meta entry={entry} />
                </span>
                <span className="flex shrink-0 items-baseline gap-2">
                  <span className="font-label text-[0.6rem] uppercase tracking-[0.2em] text-dark-night/50">{STATUS_LABEL[entry.status]}</span>
                  <span className="notebook-arrow text-dark-night/60" aria-hidden="true">
                    →
                  </span>
                </span>
              </Link>
            </li>
          ))}
        </ol>

        <p className={`mt-8 ${mono} text-xs italic text-dark-night/50`}>Drafts are being compiled — entries will open here as they are ready.</p>
      </div>
    </section>
  );
}

/**
 * /notebook/:slug. A compiling entry shows the site's "Still Compiling…" page with
 * the entry's title and a way back. Unknown slugs render nothing inside the layout,
 * the same as any other unmatched route on the site (there is no 404 page).
 */
export function NotebookEntry() {
  const { slug } = useParams();
  const entry = getNotebookEntry(slug);
  if (!entry) return null;
  // "published" entries will render their essay here once one exists.
  return <Compiling title={entry.title} backTo="/notebook" backLabel="Back to Notebook" />;
}
