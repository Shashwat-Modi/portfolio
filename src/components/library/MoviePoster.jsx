import { useState } from "react";

/*
 * Poster resolution:
 *   1. local  /images/movies/{slug}.jpg → .webp → .png
 *      (fill these with `node scripts/fetch-movie-posters.mjs` — no API key ever ships to the browser)
 *   2. a drawn editorial poster in the entry's posterTone
 * Misses are memoised per slug for the session.
 */

const LOCAL_EXTS = ["jpg", "webp", "png"];
const resolved = new Map(); // slug -> url | null

function usePoster(movie) {
  const memo = resolved.get(movie.slug);
  const [idx, setIdx] = useState(memo === undefined ? 0 : memo === null ? LOCAL_EXTS.length : LOCAL_EXTS.indexOf(memo.split(".").pop()));
  const [loaded, setLoaded] = useState(false);
  const src = idx < LOCAL_EXTS.length ? `/images/movies/${movie.slug}.${LOCAL_EXTS[idx]}` : null;
  return {
    src,
    loaded,
    onLoad: () => {
      resolved.set(movie.slug, src);
      setLoaded(true);
    },
    onError: () => {
      setLoaded(false);
      if (idx + 1 >= LOCAL_EXTS.length) resolved.set(movie.slug, null);
      setIdx(idx + 1);
    },
  };
}

/** Drawn editorial cinema poster: tone background, grain, display serif title, year. */
function DrawnPoster({ movie, compact }) {
  return (
    <div className="movie-grain absolute inset-0 flex flex-col justify-between p-[10%] text-[#f1e8d8]" style={{ backgroundColor: movie.posterTone }}>
      <span className={`font-label uppercase opacity-70 ${compact ? "text-[0.4rem] tracking-[0.2em]" : "text-[0.55rem] tracking-[0.28em]"}`}>
        {movie.type === "show" ? "Series" : "Film"}
      </span>
      <div>
        <p className={`font-['Cormorant_Garamond',serif] font-semibold leading-[1.02] ${compact ? "text-[0.85rem]" : "text-[clamp(1.2rem,2.1vw,1.7rem)]"}`}>
          {movie.title}
        </p>
        <span className="mt-[8%] block h-px w-[28%] bg-current opacity-40" aria-hidden="true" />
        <p className={`mt-[6%] font-label opacity-75 ${compact ? "text-[0.42rem] tracking-[0.14em]" : "text-[0.62rem] tracking-[0.2em]"}`}>{movie.year}</p>
      </div>
    </div>
  );
}

export default function MoviePoster({ movie, compact = false, className = "" }) {
  const { src, loaded, onLoad, onError } = usePoster(movie);
  return (
    <div className={`relative aspect-[2/3] overflow-hidden rounded-[4px] ${className}`}>
      <DrawnPoster movie={movie} compact={compact} />
      {src && (
        <img
          key={src}
          src={src}
          alt=""
          loading="lazy"
          decoding="async"
          onLoad={onLoad}
          onError={onError}
          className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-500 ${loaded ? "opacity-100" : "opacity-0"}`}
        />
      )}
    </div>
  );
}
