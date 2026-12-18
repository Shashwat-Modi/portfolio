import { useDeferredValue, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { BOOKS } from "../../data/library/books";
import { MOVIES } from "../../data/library/movies";
import { PLAYS } from "../../data/library/plays";

/*
 * The library's index: every book, play and screen as a plain A–Z list of
 * title + author / director, each linking to the same page the shelf links to.
 * Three type toggles and a search that narrows the list on every keystroke:
 * every word typed must appear somewhere in the title or the author/director.
 */

const KINDS = [
  { id: "book", label: "Books" },
  { id: "play", label: "Plays" },
  { id: "screen", label: "Movies & Shows" },
];

const fold = (s) =>
  s
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[’‘]/g, "'");

/** Sort key: drop a leading article so "The Guest List" files under G. */
const sortKey = (title) => fold(title).replace(/^(the|a|an)\s+/, "");

const ENTRIES = [
  ...BOOKS.map((b) => ({ kind: "book", tag: "Book", key: `b-${b.slug}`, title: b.title, by: b.author, search: [b.author], to: `/library/books/${b.slug}` })),
  ...PLAYS.map((p) => ({
    kind: "play",
    tag: "Play",
    key: `p-${p.slug}`,
    title: p.title,
    by: p.writer ?? "",
    search: [p.writer, p.director].filter(Boolean),
    to: `/library/plays/${p.slug}`,
  })),
  ...MOVIES.map((m) => ({
    kind: "screen",
    tag: m.type === "show" ? "Series" : "Film",
    key: `m-${m.slug}`,
    title: m.title,
    by: m.directorOrCreator,
    search: [m.directorOrCreator],
    to: `/library/movies#${m.slug}`,
  })),
]
  .map((e) => ({ ...e, sort: sortKey(e.title), haystack: fold([e.title, ...e.search].join(" ")) }))
  .sort((a, b) => a.sort.localeCompare(b.sort, "en", { numeric: true }));

const TOTALS = ENTRIES.reduce((acc, e) => ({ ...acc, [e.kind]: (acc[e.kind] ?? 0) + 1 }), {});
const letterOf = (e) => (/^[a-z]/.test(e.sort) ? e.sort[0].toUpperCase() : "#");

export default function LibraryIndex() {
  const [query, setQuery] = useState("");
  const [on, setOn] = useState({ book: true, play: true, screen: true });
  const q = useDeferredValue(query);

  const results = useMemo(() => {
    const words = fold(q).split(/\s+/).filter(Boolean);
    return ENTRIES.filter((e) => on[e.kind] && words.every((w) => e.haystack.includes(w)));
  }, [q, on]);

  const groups = useMemo(() => {
    const out = [];
    for (const e of results) {
      const l = letterOf(e);
      if (out.at(-1)?.letter !== l) out.push({ letter: l, items: [] });
      out.at(-1).items.push(e);
    }
    return out;
  }, [results]);

  const noneOn = !Object.values(on).some(Boolean);

  return (
    <section className="mx-auto max-w-3xl px-6 py-16 md:px-10 md:py-20">
      <Link
        to="/library"
        className="inline-block border-b border-dark-night/30 pb-0.5 font-serif text-base italic text-dark-night transition-colors duration-200 hover:border-dark-night"
      >
        ← Back to the library
      </Link>
      <h1 className="mt-8 font-['Cormorant_Garamond',serif] text-4xl font-semibold text-dark-night md:text-5xl">Index</h1>
      <p className="mt-2 font-serif text-base italic text-dark-night/70">Everything in the library, A to Z.</p>

      <div className="mt-8">
        <label htmlFor="library-search" className="sr-only">
          Search titles, authors and directors
        </label>
        <input
          id="library-search"
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search a title, author or director…"
          autoComplete="off"
          spellCheck="false"
          className="w-full rounded-[4px] border border-dark-night/25 bg-[#f6efe1]/70 px-4 py-2.5 font-serif text-base text-charcoal placeholder:italic placeholder:text-dark-night/45 focus:border-dark-night/60 focus:outline-none"
        />
        <div className="mt-3 flex flex-wrap items-center gap-2" role="group" aria-label="Show">
          {KINDS.map((k) => (
            <button
              key={k.id}
              type="button"
              aria-pressed={on[k.id]}
              onClick={() => setOn((s) => ({ ...s, [k.id]: !s[k.id] }))}
              className={`rounded-full border px-3 py-1 font-label text-[0.62rem] uppercase tracking-[0.16em] transition-colors ${
                on[k.id] ? "border-charcoal bg-charcoal text-snowfall" : "border-dark-night/25 text-dark-night/60 hover:border-dark-night/50"
              }`}
            >
              {k.label} <span className="opacity-60">{TOTALS[k.id] ?? 0}</span>
            </button>
          ))}
          <span className="ml-auto font-serif text-sm italic text-dark-night/55" aria-live="polite">
            {results.length} {results.length === 1 ? "entry" : "entries"}
          </span>
        </div>
      </div>

      {groups.length === 0 ? (
        <p className="mt-10 font-serif text-base italic text-dark-night/60">
          {noneOn ? "Switch on books, plays or movies & shows to see them here." : `Nothing matches “${q.trim()}”.`}
        </p>
      ) : (
        <div className="mt-4">
          {groups.map((g) => (
            <section key={g.letter} aria-label={g.letter} className="mt-6">
              <h2 className="border-b border-temple-grey pb-1 font-['Cormorant_Garamond',serif] text-xl font-semibold text-dark-night/70">{g.letter}</h2>
              <ul className="m-0 list-none p-0">
                {g.items.map((e) => (
                  <li key={e.key}>
                    <Link
                      to={e.to}
                      className="group flex items-baseline gap-3 border-b border-dotted border-temple-grey/80 py-2 text-charcoal transition-colors hover:bg-[#f6efe1]/60"
                    >
                      <span className="min-w-0 flex-1">
                        <span className="font-serif text-base group-hover:underline group-hover:underline-offset-4">{e.title}</span>
                        {e.by && <span className="font-serif text-sm italic text-dark-night/65"> — {e.by}</span>}
                      </span>
                      <span className="shrink-0 font-label text-[0.58rem] uppercase tracking-[0.18em] text-dark-night/50">{e.tag}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </div>
      )}
    </section>
  );
}
