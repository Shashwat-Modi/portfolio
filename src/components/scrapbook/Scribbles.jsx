/**
 * Keeps lowercase Greek letters lowercase inside CSS `uppercase` text.
 * Shower and Bayer notation (σ-Hydrids, α Ori…) must never become Σ / Α.
 */
export function KeepGreek({ children }) {
  if (typeof children !== "string") return children;
  return children.split(/([α-ω])/).map((part, i) =>
    /^[α-ω]$/.test(part) ? (
      <span key={i} className="normal-case">
        {part}
      </span>
    ) : (
      part
    ),
  );
}

const ARROWS = {
  // curls down and to the left
  "down-left": "M54 4C40 6 22 14 14 34M14 34l-1-11M14 34l9-6",
  // curls down and to the right
  "down-right": "M6 4c14 2 32 10 40 30M46 34l1-11M46 34l-9-6",
};

/** Tiny hand-drawn arrow, stroked in the current text colour. */
export function ScribbleArrow({ direction = "down-left", className = "" }) {
  return (
    <svg viewBox="0 0 60 40" fill="none" className={className} aria-hidden="true">
      <path d={ARROWS[direction]} stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

/**
 * Handwritten margin note (Alex Brush) with an optional arrow. Decorative:
 * hidden from assistive tech and from small phones so it never crowds content.
 */
export function MarginNote({ children, arrow, className = "" }) {
  return (
    <span
      aria-hidden="true"
      className={`pointer-events-none hidden select-none items-end gap-1 font-signature text-2xl leading-none text-dark-night/75 sm:flex ${className}`}
    >
      <span className="-rotate-3">{children}</span>
      {arrow && <ScribbleArrow direction={arrow} className="h-7 w-10 shrink-0 text-dark-night/60" />}
    </span>
  );
}
