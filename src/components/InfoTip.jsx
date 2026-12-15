import { useCallback, useEffect, useId, useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";

const EDGE = 12; // min gap to the viewport edge, px
const GAP = 8; // gap between button and popover, px
const MAX_W = 320;

/**
 * Info popover.
 * - Mouse: hovering previews it; moving onto the popover keeps it open.
 * - Click / tap / Enter: toggles a pinned-open state that stays until the
 *   button is pressed again, the user clicks outside, or presses Escape.
 * Rendered in a portal on <body> with position: fixed, so tilted or clipped
 * ancestors never affect it. Clamped horizontally inside the viewport and
 * flipped above/below the button to whichever side fits, re-measured on
 * scroll and resize.
 */
export default function InfoTip({ label, children }) {
  const [hovered, setHovered] = useState(false);
  const [pinned, setPinned] = useState(false);
  const [pos, setPos] = useState(null);
  const btnRef = useRef(null);
  const tipRef = useRef(null);
  const leaveTimer = useRef(null);
  const id = useId();
  const open = hovered || pinned;

  const close = useCallback(() => {
    clearTimeout(leaveTimer.current);
    setHovered(false);
    setPinned(false);
  }, []);

  const place = useCallback(() => {
    const btn = btnRef.current;
    const tip = tipRef.current;
    if (!btn || !tip) return;
    const r = btn.getBoundingClientRect();
    const vw = document.documentElement.clientWidth;
    const vh = window.innerHeight;
    const width = Math.min(MAX_W, vw - EDGE * 2);
    const left = Math.min(Math.max(r.left + r.width / 2 - width / 2, EDGE), vw - width - EDGE);
    const h = tip.offsetHeight;
    const spaceAbove = r.top - GAP - EDGE;
    const spaceBelow = vh - r.bottom - GAP - EDGE;
    // Prefer above; fall back to below; if neither fits, use the roomier side
    // and let the popover scroll inside its max-height.
    const above = spaceAbove >= h || (spaceBelow < h && spaceAbove > spaceBelow);
    const maxHeight = Math.max(above ? spaceAbove : spaceBelow, 80);
    const top = above ? Math.max(r.top - GAP - Math.min(h, maxHeight), EDGE) : r.bottom + GAP;
    setPos({ top, left, width, maxHeight });
  }, []);

  // Measure before paint so the popover never flashes in the wrong spot.
  useLayoutEffect(() => {
    if (!open) {
      setPos(null);
      return;
    }
    place();
  }, [open, place, children]);

  useEffect(() => {
    if (!open) return undefined;
    let frame = 0;
    const onMove = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(place);
    };
    const onDown = (e) => {
      if (!btnRef.current?.contains(e.target) && !tipRef.current?.contains(e.target)) close();
    };
    const onKey = (e) => {
      if (e.key === "Escape") {
        close();
        btnRef.current?.focus();
      }
    };
    window.addEventListener("scroll", onMove, { passive: true, capture: true });
    window.addEventListener("resize", onMove);
    document.addEventListener("pointerdown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onMove, { capture: true });
      window.removeEventListener("resize", onMove);
      document.removeEventListener("pointerdown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open, place, close]);

  useEffect(() => () => clearTimeout(leaveTimer.current), []);

  const hoverIn = (e) => {
    if (e.pointerType !== "mouse") return;
    clearTimeout(leaveTimer.current);
    setHovered(true);
  };
  // Short grace period so the mouse can travel from the button onto the popover.
  const hoverOut = (e) => {
    if (e.pointerType !== "mouse") return;
    clearTimeout(leaveTimer.current);
    leaveTimer.current = setTimeout(() => setHovered(false), 140);
  };

  return (
    <>
      <button
        ref={btnRef}
        type="button"
        aria-label={label}
        aria-expanded={open}
        aria-describedby={open ? id : undefined}
        onPointerEnter={hoverIn}
        onPointerLeave={hoverOut}
        onClick={(e) => {
          e.stopPropagation();
          if (pinned) close();
          else setPinned(true);
        }}
        onBlur={(e) => {
          // Keyboard users tabbing away close it; clicks outside are handled above.
          if (e.relatedTarget && !tipRef.current?.contains(e.relatedTarget)) close();
        }}
        className={`ml-1 inline-flex h-5 w-5 items-center justify-center rounded-full border align-middle font-label text-[10px] normal-case leading-none tracking-normal transition-colors ${
          pinned
            ? "border-charcoal bg-charcoal text-snowfall"
            : "border-dark-night/40 text-dark-night/70 hover:border-dark-night hover:text-dark-night"
        }`}
      >
        i
      </button>
      {open &&
        createPortal(
          <div
            ref={tipRef}
            id={id}
            role="tooltip"
            onPointerEnter={hoverIn}
            onPointerLeave={hoverOut}
            onClick={(e) => e.stopPropagation()}
            style={{
              position: "fixed",
              top: pos?.top ?? 0,
              left: pos?.left ?? 0,
              width: pos?.width ?? Math.min(MAX_W, window.innerWidth - EDGE * 2),
              maxHeight: pos?.maxHeight,
              visibility: pos ? "visible" : "hidden",
            }}
            className="z-[70] max-w-[min(320px,calc(100vw-24px))] overflow-y-auto border border-temple-grey bg-snowfall p-4 text-left font-sans text-sm font-normal not-italic normal-case leading-relaxed tracking-normal text-dark-night shadow-xl shadow-dark-night/15"
          >
            {children}
          </div>,
          document.body,
        )}
    </>
  );
}
