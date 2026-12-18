import { useEffect, useState } from "react";
import { localCoverUrl, openLibraryCoverUrl, spineTitle } from "../../data/library/books";

/*
 * Cover resolution, in order:
 *   1. local snap   /images/books/{slug}.jpg  (or book.coverImage) — drop a photo of my own copy in and it wins
 *   2. Open Library by ISBN (default=false → 404 when missing; < 80px wide counts as a miss)
 *   3. Google Books volumes API (ISBN first; title + author only for books with no ISBN)
 *   4. a drawn heirloom jacket in the spine colours
 * Each slug's outcome is memoised for the session, so re-hovering never re-requests.
 */

const MIN_WIDTH = 80;
const resolved = new Map(); // slug -> { stage, url }
const googleLookups = new Map(); // slug -> Promise<string | null>

const norm = (s) => s.toLowerCase().replace(/[^a-z0-9 ]/g, "").trim();

function googleCover(book) {
  if (googleLookups.has(book.slug)) return googleLookups.get(book.slug);
  const lookup = (async () => {
    const storeKey = `library-cover:${book.slug}`;
    try {
      const cached = sessionStorage.getItem(storeKey);
      if (cached !== null) return cached || null;
    } catch {
      /* storage unavailable */
    }
    const title = spineTitle(book.title);
    const surname = book.author.split(/,| & | with /)[0].trim().split(/\s+/).pop();
    const queries = [];
    if (book.isbn) queries.push(`isbn:${book.isbn}`);
    // Title search can land on a different book, so it's only used when there's no ISBN,
    // and never for a placeholder title still marked "(confirm …)".
    else if (!/\(.*\)/.test(book.title)) queries.push(`intitle:"${title}" inauthor:${surname}`);

    let url = null;
    for (const q of queries) {
      try {
        const res = await fetch(
          `https://www.googleapis.com/books/v1/volumes?q=${encodeURIComponent(q)}&maxResults=5&fields=items(volumeInfo(title,imageLinks))`,
        );
        if (!res.ok) continue;
        const data = await res.json();
        for (const item of data.items ?? []) {
          const info = item.volumeInfo ?? {};
          if (!q.startsWith("isbn:") && !norm(info.title ?? "").includes(norm(title).slice(0, 12))) continue;
          const links = info.imageLinks ?? {};
          const raw = links.extraLarge || links.large || links.medium || links.small || links.thumbnail || links.smallThumbnail;
          if (raw) {
            url = raw.replace(/^http:/, "https:").replace("&edge=curl", "");
            break;
          }
        }
      } catch {
        /* network / quota: fall through to the drawn jacket */
      }
      if (url) break;
    }
    try {
      sessionStorage.setItem(storeKey, url ?? "");
    } catch {
      /* ignore */
    }
    return url;
  })();
  googleLookups.set(book.slug, lookup);
  return lookup;
}

function useCover(book) {
  const stages = ["local", ...(book.isbn ? ["openlibrary"] : []), "google", "none"];
  const memo = resolved.get(book.slug);
  const [stage, setStage] = useState(memo?.stage ?? stages[0]);
  const [googleUrl, setGoogleUrl] = useState(memo?.stage === "google" ? memo.url : null);
  const [loaded, setLoaded] = useState(false);

  const advance = () => {
    setLoaded(false);
    setStage((s) => {
      const next = stages[stages.indexOf(s) + 1] ?? "none";
      if (next === "none") resolved.set(book.slug, { stage: "none" });
      return next;
    });
  };

  useEffect(() => {
    if (stage !== "google" || googleUrl) return;
    let alive = true;
    googleCover(book).then((url) => {
      if (!alive) return;
      if (url) setGoogleUrl(url);
      else advance();
    });
    return () => {
      alive = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [stage, book.slug]);

  const src =
    stage === "local" ? localCoverUrl(book) : stage === "openlibrary" ? openLibraryCoverUrl(book) : stage === "google" ? googleUrl : null;

  const onLoad = (e) => {
    if (e.currentTarget.naturalWidth < MIN_WIDTH) return advance();
    resolved.set(book.slug, { stage, url: src });
    setLoaded(true);
  };

  return { src, loaded, onLoad, onError: advance };
}

/** Heirloom cloth/paper jacket drawn in the spine colours. */
function Jacket({ book, compact }) {
  return (
    <div className="cloth-grain absolute inset-0 flex p-[9%]" style={{ "--fg": book.textColor }}>
      <div className="book-jacket-frame flex flex-1 flex-col items-center justify-center gap-[10%] px-[6%] text-center">
        <p
          className={`font-['Cormorant_Garamond',serif] font-semibold leading-[1.05] ${compact ? "text-[0.7rem]" : "text-[clamp(1.05rem,2.2vw,1.6rem)]"}`}
        >
          {spineTitle(book.title)}
        </p>
        <span className="h-px w-[30%] bg-current opacity-40" aria-hidden="true" />
        <p className={`font-label uppercase opacity-85 ${compact ? "text-[0.42rem] tracking-[0.14em]" : "text-[0.62rem] tracking-[0.24em]"}`}>
          {book.author.split(/,| with /)[0]}
        </p>
      </div>
    </div>
  );
}

export default function BookCover({ book, className = "", compact = false, eager = false }) {
  const { src, loaded, onLoad, onError } = useCover(book);
  return (
    <div
      className={`relative aspect-[2/3] overflow-hidden rounded-[3px] shadow-[0_1px_2px_rgb(84_62_40/0.15),0_12px_22px_-12px_rgb(84_62_40/0.45)] ${className}`}
      style={{ backgroundColor: book.spineColor, color: book.textColor }}
    >
      <Jacket book={book} compact={compact} />
      <div
        className="pointer-events-none absolute inset-y-0 left-0 w-[7%]"
        style={{ background: "linear-gradient(90deg, rgb(30 20 10 / 0.22), rgb(255 248 235 / 0.08) 60%, transparent)" }}
        aria-hidden="true"
      />
      {src && (
        <img
          key={src}
          src={src}
          alt={`Cover of ${book.title}`}
          loading={eager ? "eager" : "lazy"}
          decoding="async"
          referrerPolicy="no-referrer"
          onLoad={onLoad}
          onError={onError}
          className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-500 ${loaded ? "opacity-100" : "opacity-0"}`}
        />
      )}
    </div>
  );
}
