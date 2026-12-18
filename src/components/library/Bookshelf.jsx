import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import BookCover from "./BookCover";
import { STATUS_LABEL, estimatedReadTime, spineAuthor, spineMetrics, spineTitle } from "../../data/library/books";

const CARD_W = 320;
const CARD_H_EST = 150; // rough card height, only used to decide above vs below
const LIFT = 24; // px the spine slides out (matches .spine:hover in index.css)

/** One spine. Geometry is deterministic (seeded from the slug) — see spineMetrics(). */
function Spine({ book, onPeek, onLeave }) {
  const m = spineMetrics(book);
  const showAuthor = m.width >= 30;
  const lean = m.tilt > 0 ? "lean-right" : m.tilt < 0 ? "lean-left" : "";
  // a leaning book needs room on the side it leans toward: h · sin(θ)
  const leanRoom = Math.ceil(m.height * Math.sin((Math.abs(m.tilt) * Math.PI) / 180));

  return (
    <li
      className="spine-slot"
      style={m.tilt > 0 ? { marginRight: leanRoom } : m.tilt < 0 ? { marginLeft: leanRoom } : undefined}
    >
      <Link
        to={`/library/books/${book.slug}`}
        className={`spine binding-${m.binding} spine-font-${m.font} ${lean}`}
        style={{ "--w": `${m.width}px`, "--h": `${m.height}px`, "--tilt": `${m.tilt}deg`, "--bg": book.spineColor, "--fg": book.textColor, "--accent": book.accentColor }}
        aria-label={`${book.title} by ${book.author} — ${STATUS_LABEL[book.status]}`}
        onPointerEnter={(e) => e.pointerType === "mouse" && onPeek(book, e.currentTarget)}
        onPointerLeave={onLeave}
        onFocus={(e) => e.currentTarget.matches(":focus-visible") && onPeek(book, e.currentTarget)}
        onBlur={onLeave}
      >
        {book.status === "reading" && <span className="spine-ribbon" aria-hidden="true" />}
        {book.accentColor && <span className="spine-accent" aria-hidden="true" />}
        <span className="spine-text" aria-hidden="true">
          <span className="spine-title">{spineTitle(book.title)}</span>
          {showAuthor && <span className="spine-author">{spineAuthor(book.author)}</span>}
        </span>
      </Link>
    </li>
  );
}

/** The floating preview: cover left, details right. Never interactive (pointer-events: none). */
function PreviewCard({ peek, open }) {
  const book = peek?.book;
  if (!book) return null;
  const readTime = estimatedReadTime(book.pages);
  return (
    <div className="shelf-card" data-open={open} style={{ left: peek.left, bottom: peek.bottom, top: peek.top }} aria-hidden="true">
      <div className="flex gap-4 p-3.5">
        <BookCover key={book.slug} book={book} compact className="w-[4.5rem] shrink-0 self-start" />
        <div className="min-w-0 flex-1">
          <p className="font-['Cormorant_Garamond',serif] text-xl font-semibold leading-tight text-charcoal">{book.title}</p>
          <p className="mt-0.5 truncate font-serif text-[0.85rem] italic text-dark-night/80">{book.author}</p>
          <div className="mt-2 flex flex-wrap items-center gap-1.5">
            <span
              className={`rounded-full px-2 py-0.5 font-label text-[0.6rem] font-medium uppercase tracking-[0.14em] ${
                book.status === "reading" ? "bg-[#9c4136]/12 text-[#8c3b33]" : book.status === "read" ? "bg-[#35593f]/12 text-[#35593f]" : "bg-dark-night/10 text-dark-night"
              }`}
            >
              {STATUS_LABEL[book.status]}
            </span>
            {readTime && <span className="font-label text-[0.62rem] tracking-[0.1em] text-dark-night/70">{readTime}</span>}
          </div>
          <div className="mt-2 flex flex-wrap gap-1">
            {book.genres.slice(0, 2).map((g) => (
              <span key={g} className="rounded-sm border border-dark-night/15 px-1.5 py-px font-label text-[0.58rem] uppercase tracking-[0.1em] text-dark-night/70">
                {g}
              </span>
            ))}
          </div>
          <p className="mt-2 truncate font-serif text-[0.8rem] italic text-dark-night/65">{book.shortNote ?? "Still annotating…"}</p>
        </div>
      </div>
    </div>
  );
}

/**
 * A shelf of spines with a shared hover card. layout="row" is a single scrollable
 * shelf with arrow buttons; layout="wrap" wraps onto as many planks as it needs.
 * The card lives outside the scroller so it is never clipped, and it is clamped
 * horizontally inside this component's box.
 */
export default function Bookshelf({ books, layout = "row", label = "Bookshelf", emptyText }) {
  const wrapRef = useRef(null);
  const scrollRef = useRef(null);
  const [peek, setPeek] = useState(null);
  const [open, setOpen] = useState(false);
  const [edges, setEdges] = useState({ start: true, end: true });

  const onPeek = useCallback((book, el) => {
    const wrap = wrapRef.current;
    if (!wrap) return;
    const w = wrap.getBoundingClientRect();
    const s = el.getBoundingClientRect();
    const centre = s.left + s.width / 2 - w.left;
    const left = Math.min(Math.max(centre - CARD_W / 2, 0), Math.max(0, w.width - CARD_W));
    // Resting top of the spine (the <li> never moves vertically and offsetHeight ignores
    // transforms), then sit just above where it will be once it has slid out.
    const slotBottom = el.parentElement.getBoundingClientRect().bottom;
    const restingTop = slotBottom - el.offsetHeight;
    // Flip below the shelf when the card would slide under a sticky/fixed header.
    const navBottom = Math.max(
      0,
      ...[...document.querySelectorAll("header, nav")]
        .filter((n) => ["sticky", "fixed"].includes(getComputedStyle(n).position))
        .map((n) => n.getBoundingClientRect().bottom),
    );
    const above = restingTop - LIFT - 10 - CARD_H_EST > navBottom + 8;
    setPeek(
      above
        ? { book, left, bottom: w.bottom - restingTop + LIFT + 10 }
        : { book, left, top: slotBottom - w.top + (layout === "row" ? 15 : 0) + 12 },
    );
    setOpen(true);
  }, [layout]);
  const onLeave = useCallback(() => setOpen(false), []);

  const updateEdges = useCallback(() => {
    const el = scrollRef.current;
    if (!el) return;
    setEdges({ start: el.scrollLeft <= 2, end: el.scrollLeft + el.clientWidth >= el.scrollWidth - 2 });
  }, []);

  useLayoutEffect(() => {
    if (layout !== "row") return;
    updateEdges();
    const el = scrollRef.current;
    el?.scrollTo({ left: 0 });
    updateEdges();
  }, [books, layout, updateEdges]);

  useEffect(() => {
    if (layout !== "row") return;
    const el = scrollRef.current;
    const onScroll = () => {
      setOpen(false);
      updateEdges();
    };
    el?.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", updateEdges);
    return () => {
      el?.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", updateEdges);
    };
  }, [layout, updateEdges]);

  const scrollBy = (dir) => {
    const el = scrollRef.current;
    if (el) el.scrollBy({ left: dir * el.clientWidth * 0.8 });
  };

  const spines = books.map((b) => <Spine key={b.slug} book={b} onPeek={onPeek} onLeave={onLeave} />);

  return (
    <div ref={wrapRef} className="relative">
      {layout === "row" ? (
        <>
          <div className="relative">
            <ul ref={scrollRef} className="shelf-scroller m-0 h-[279px] list-none" aria-label={label}>
              {spines}
              {books.length === 0 && emptyText && (
                <li className="flex h-full items-end pb-6 font-serif text-base italic text-dark-night/60">{emptyText}</li>
              )}
            </ul>
            {/* soft fade at the scroll edges */}
            {!edges.start && <div className="pointer-events-none absolute inset-y-0 left-0 w-10 bg-gradient-to-r from-snowfall to-transparent" aria-hidden="true" />}
            {!edges.end && <div className="pointer-events-none absolute inset-y-0 right-0 w-10 bg-gradient-to-l from-snowfall to-transparent" aria-hidden="true" />}
          </div>
          <div className="shelf-ledge" aria-hidden="true" />
          <ShelfArrows edges={edges} onScroll={scrollBy} />
        </>
      ) : (
        <ul className="shelf-wrap" aria-label={label}>
          {spines}
        </ul>
      )}
      <PreviewCard peek={peek} open={open} />
    </div>
  );
}

function ShelfArrows({ edges, onScroll }) {
  if (edges.start && edges.end) return null;
  const btn =
    "absolute top-[118px] z-10 grid h-9 w-9 place-items-center rounded-full border border-dark-night/15 bg-[#fbf6ec]/95 text-lg text-charcoal shadow-[0_6px_14px_-8px_rgb(84_62_40/0.6)] transition-opacity duration-200 hover:bg-white disabled:pointer-events-none disabled:opacity-0";
  return (
    <>
      <button type="button" className={`${btn} -left-4`} onClick={() => onScroll(-1)} disabled={edges.start} aria-label="Scroll shelf left">
        ‹
      </button>
      <button type="button" className={`${btn} -right-4`} onClick={() => onScroll(1)} disabled={edges.end} aria-label="Scroll shelf right">
        ›
      </button>
    </>
  );
}
