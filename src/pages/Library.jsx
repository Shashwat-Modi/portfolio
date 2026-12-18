import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import Bookshelf from "../components/library/Bookshelf";
import MoviePoster from "../components/library/MoviePoster";
import { Playbill } from "./library/Plays";
import { currentlyReading, libraryIntro, shelfBooks, spineTitle } from "../data/library/books";
import { MOVIES } from "../data/library/movies";
import { PLAYS } from "../data/library/plays";

const labelClass = "font-label text-xs font-light uppercase tracking-[0.2em] text-charcoal";

const FILTERS = [
  { id: "all", label: "All" },
  { id: "read", label: "Read" },
  { id: "reading", label: "Reading" },
  { id: "to-read", label: "On the Shelf" },
];

const COUNTS = shelfBooks.reduce((acc, b) => ({ ...acc, [b.status]: (acc[b.status] ?? 0) + 1 }), { all: shelfBooks.length });
const filterBooks = (f) => (f === "all" ? shelfBooks : shelfBooks.filter((b) => b.status === f));
const emptyTextFor = (f) => (f === "read" ? "Nothing marked finished yet — give it time." : "Nothing here yet.");

/** "Vera Wong's Unsolicited Advice…" -> "Vera Wong's": first words up to ~14 characters. */
function shortTitle(title) {
  const words = spineTitle(title).split(" ");
  let out = words[0];
  for (const w of words.slice(1)) {
    if ((out + " " + w).length > 14) break;
    out += " " + w;
  }
  return out;
}

function FilterPills({ value, onChange, label }) {
  return (
    <div className="flex flex-wrap gap-1.5" role="group" aria-label={label}>
      {FILTERS.map((f) => (
        <button
          key={f.id}
          type="button"
          onClick={() => onChange(f.id)}
          aria-pressed={value === f.id}
          className={`rounded-full border px-3 py-1 font-label text-[0.65rem] uppercase tracking-[0.14em] transition-colors ${
            value === f.id ? "border-charcoal bg-charcoal text-snowfall" : "border-dark-night/20 text-dark-night/75 hover:border-dark-night/50 hover:text-charcoal"
          }`}
        >
          {f.label}
          <span className="ml-1.5 opacity-60">{COUNTS[f.id] ?? 0}</span>
        </button>
      ))}
    </div>
  );
}

function VignetteHeader({ title, to }) {
  return (
    <div className="flex items-baseline justify-between">
      <Link to={to} className={`${labelClass} hover:underline hover:underline-offset-4`}>
        {title}
      </Link>
      <Link to={to} className="font-serif text-sm italic text-dark-night/70 transition-colors hover:text-charcoal">
        See all →
      </Link>
    </div>
  );
}

function PlaysVignette() {
  return (
    <div className="flex flex-col">
      <VignetteHeader title="Plays" to="/library/plays" />
      <ul className="mt-3 flex h-[150px] list-none items-center justify-center gap-5 p-0">
        {PLAYS.slice(0, 2).map((p, i) => (
          <li key={p.slug} className="w-[min(46%,13rem)] min-w-0">
            <Link to={`/library/plays/${p.slug}`} aria-label={p.title} className="block transition-transform duration-300 hover:-translate-y-1">
              <Playbill play={p} className={i % 2 ? "rotate-[1.5deg]" : "-rotate-[1.2deg]"} />
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}

// Fixed stagger for the mini-cluster: [rotate, lift] per poster.
const CLUSTER = [
  [-6, 10],
  [3, -2],
  [-2, 6],
  [5, -6],
  [-4, 4],
];

function MoviesVignette() {
  return (
    <div className="flex flex-col">
      <VignetteHeader title="Movies & Shows" to="/library/movies" />
      <Link
        to="/library/movies"
        aria-label={`Movies & Shows — ${MOVIES.length} watched`}
        className="poster-cluster mt-3 flex h-[150px] items-center justify-center"
      >
        {MOVIES.slice(0, CLUSTER.length).map((m, i) => (
          <div
            key={m.slug}
            className="-mx-1 w-[clamp(3.6rem,16vw,6rem)] shrink-0 shadow-[0_10px_18px_-10px_rgb(30_20_10/0.6)]"
            style={{ rotate: `${CLUSTER[i][0]}deg`, marginTop: CLUSTER[i][1], zIndex: i % 2 ? 2 : 1 }}
          >
            <MoviePoster movie={m} compact />
          </div>
        ))}
      </Link>
    </div>
  );
}

export default function Library() {
  const [topFilter, setTopFilter] = useState("all");
  const [allFilter, setAllFilter] = useState("all");
  const topBooks = useMemo(() => filterBooks(topFilter), [topFilter]);
  const allBooks = useMemo(() => filterBooks(allFilter), [allFilter]);

  return (
    <section className="mx-auto max-w-6xl px-6 pb-24 pt-6 md:px-10 md:pt-7">
      {/* Compact header */}
      <header className="flex flex-col gap-x-8 gap-y-1 md:flex-row md:items-baseline">
        <h1 className="font-['Cormorant_Garamond',serif] text-4xl font-semibold text-dark-night md:text-[2.6rem]">{libraryIntro.heading}</h1>
        <p className="font-serif text-base italic text-dark-night/75">{libraryIntro.message}</p>
        {currentlyReading.length > 0 && (
          <p className="font-serif text-sm italic text-dark-night/60 md:ml-auto md:whitespace-nowrap">
            Currently open:{" "}
            {currentlyReading.map((b, i) => (
              <span key={b.slug}>
                {i > 0 && " · "}
                <Link to={`/library/books/${b.slug}`} className="text-dark-night/80 underline decoration-dark-night/25 underline-offset-4 hover:decoration-dark-night">
                  {shortTitle(b.title)}
                </Link>
              </span>
            ))}
          </p>
        )}
      </header>

      {/* Band 1 — the shelf carousel */}
      <div className="mt-3">
        <div className="relative z-10 flex flex-wrap items-center justify-between gap-x-6 gap-y-2">
          <a href="#books" className={`${labelClass} hover:underline hover:underline-offset-4`}>
            Books
          </a>
          <FilterPills value={topFilter} onChange={setTopFilter} label="Filter the shelf" />
        </div>
        <div className="-mt-6">
          <Bookshelf books={topBooks} layout="row" label="Bookshelf" emptyText={emptyTextFor(topFilter)} />
        </div>
      </div>

      {/* Band 2 — plays + movies & shows */}
      <div className="mt-5 grid gap-10 md:grid-cols-2 md:gap-12">
        <PlaysVignette />
        <MoviesVignette />
      </div>

      {/* Below the fold: every book at once */}
      <section id="books" className="mt-24 scroll-mt-28 border-t border-temple-grey pt-10">
        <div className="flex flex-wrap items-end justify-between gap-x-8 gap-y-4">
          <div>
            <h2 className="font-['Cormorant_Garamond',serif] text-3xl font-semibold text-dark-night">Books</h2>
            <p className="mt-1 font-serif text-base italic text-dark-night/70">An open shelf, still growing.</p>
          </div>
          <FilterPills value={allFilter} onChange={setAllFilter} label="Filter all books" />
        </div>
        <div className="mt-14">
          {allBooks.length > 0 ? (
            <Bookshelf books={allBooks} layout="wrap" label="All books" />
          ) : (
            <p className="font-serif text-base italic text-dark-night/60">{emptyTextFor(allFilter)}</p>
          )}
        </div>
        <p className="mt-8 font-serif text-sm italic text-dark-night/55">A ribbon marks a book in progress. Heights and thicknesses follow the real books.</p>
      </section>

      {/* The index: every book, play and screen as a searchable A–Z list */}
      <div className="mt-16 border-t border-temple-grey pt-8 text-center">
        <Link
          to="/library/index"
          className="inline-block border-b border-dark-night/30 pb-0.5 font-serif text-lg italic text-dark-night transition-colors duration-200 hover:border-dark-night"
        >
          Browse the index: every book, play &amp; screen, A to Z →
        </Link>
      </div>
    </section>
  );
}
