import { useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import MoviePoster from "../../components/library/MoviePoster";
import { MOVIES, shuffled } from "../../data/library/movies";

/**
 * One poster tile. Hover / keyboard focus shows the overlay via CSS; a tap on touch
 * toggles it (tracked in state so it doesn't depend on sticky :hover).
 */
function Tile({ movie, open, onToggle }) {
  return (
    <li id={movie.slug} className="list-none scroll-mt-32">
      <button
        type="button"
        className="movie-tile group relative block w-full overflow-hidden rounded-[4px] text-left shadow-[0_1px_2px_rgb(84_62_40/0.15),0_14px_24px_-14px_rgb(84_62_40/0.55)] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-charcoal"
        data-open={open}
        aria-expanded={open}
        aria-label={`${movie.title} (${movie.year})`}
        onClick={onToggle}
      >
        <MoviePoster movie={movie} />
        <div className="movie-overlay absolute inset-0 flex flex-col justify-end bg-gradient-to-t from-[#1d1916]/97 via-[#1d1916]/88 to-[#1d1916]/35 p-3.5 text-[#f1e8d8] sm:p-4">
          <p className="font-['Cormorant_Garamond',serif] text-xl font-semibold leading-tight">{movie.title}</p>
          <p className="mt-0.5 font-label text-[0.62rem] uppercase tracking-[0.18em] opacity-75">
            {movie.year} · {movie.type === "show" ? "Series" : "Film"}
          </p>
          <p className="mt-2 text-[0.8rem] leading-snug">
            <span className="opacity-60">{movie.directorLabel} · </span>
            {movie.directorOrCreator}
          </p>
          <p className="mt-1 text-[0.78rem] leading-snug">
            <span className="opacity-60">Cast · </span>
            {movie.cast.join(", ")}
          </p>
        </div>
      </button>
    </li>
  );
}

export default function Movies() {
  // Static order on first render, shuffled after mount: no layout shift (fixed 2:3 tiles).
  const [order, setOrder] = useState(MOVIES);
  const [open, setOpen] = useState(null);
  useEffect(() => setOrder(shuffled(MOVIES)), []);

  // Arriving from the index (/library/movies#slug): open that tile and bring it into view.
  const { hash } = useLocation();
  const target = decodeURIComponent(hash.slice(1));
  useEffect(() => {
    if (!target || !MOVIES.some((m) => m.slug === target)) return;
    setOpen(target);
    const id = requestAnimationFrame(() => document.getElementById(target)?.scrollIntoView({ block: "center", behavior: "smooth" }));
    return () => cancelAnimationFrame(id);
  }, [target]);

  return (
    <section className="mx-auto max-w-6xl px-6 py-16 md:px-10 md:py-20">
      <Link
        to="/library"
        className="inline-block border-b border-dark-night/30 pb-0.5 font-serif text-base italic text-dark-night transition-colors duration-200 hover:border-dark-night"
      >
        ← Back to the library
      </Link>
      <div className="mt-8 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-['Cormorant_Garamond',serif] text-4xl font-semibold text-dark-night md:text-5xl">Movies &amp; Shows</h1>
          <p className="mt-2 font-serif text-base italic text-dark-night/70">Screens I&rsquo;ve enjoyed, in no particular order.</p>
        </div>
        <button
          type="button"
          onClick={() => {
            setOpen(null);
            setOrder(shuffled(MOVIES));
          }}
          className="rounded-full border border-dark-night/20 px-3 py-1 font-label text-[0.62rem] uppercase tracking-[0.16em] text-dark-night/70 transition-colors hover:border-dark-night/50 hover:text-charcoal"
        >
          Shuffle
        </button>
      </div>

      <ul className="mt-10 grid grid-cols-2 gap-4 p-0 sm:grid-cols-3 sm:gap-5 md:grid-cols-4 lg:grid-cols-5">
        {order.map((m) => (
          <Tile key={m.slug} movie={m} open={open === m.slug} onToggle={() => setOpen((o) => (o === m.slug ? null : m.slug))} />
        ))}
      </ul>
    </section>
  );
}
