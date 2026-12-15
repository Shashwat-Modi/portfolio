import { useEffect, useRef } from "react";
import { createPortal } from "react-dom";

/**
 * Full-screen interactive stage. Whatever is passed as `children` renders
 * inside a box locked to the photo's aspect ratio and sized to fit both
 * portrait and landscape phones, so percentage-positioned overlays (slider
 * divider, star rings) stay exactly where they belong.
 *
 * - `controls`: extra controls in the top bar (pills, switches)
 * - `footer`:   optional row under the stage (e.g. scrollable stop pills)
 * - Escape, the Close button, or a click on the dark backdrop closes it.
 * - Page scroll is locked while open; focus returns to the opener on close.
 */
export default function LightboxModal({ open, onClose, title, controls, footer, width = 2000, height = 1479, children }) {
  const closeRef = useRef(null);

  useEffect(() => {
    if (!open) return undefined;
    const opener = document.activeElement;
    const { overflow } = document.body.style;
    document.body.style.overflow = "hidden";
    closeRef.current?.focus();
    const onKey = (e) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = overflow;
      document.removeEventListener("keydown", onKey);
      opener?.focus?.();
    };
  }, [open, onClose]);

  if (!open) return null;

  // Height left for the stage once the bar (and footer) are placed. The stage
  // takes at most 78vh, less on short landscape phones, and never over 94vw.
  const chrome = footer ? "8.5rem" : "5rem";
  const stageWidth = `min(94vw, calc(min(78vh, 100dvh - ${chrome}) * (${width} / ${height})))`;
  const stop = (e) => e.stopPropagation();

  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      aria-label={title}
      className="fixed inset-0 z-[80] flex flex-col items-center justify-center gap-3 bg-black/95 p-3 text-white"
      onClick={onClose}
    >
      <div className="flex w-full max-w-[94vw] flex-wrap items-center gap-x-4 gap-y-2" style={{ width: stageWidth }} onClick={stop}>
        <p className="mr-auto font-serif text-base italic text-white/90 sm:text-lg">{title}</p>
        {controls}
        <button
          ref={closeRef}
          type="button"
          onClick={onClose}
          aria-label="Close full-screen view"
          className="inline-flex h-8 items-center gap-2 border border-white/35 px-3 font-label text-[11px] uppercase tracking-[0.16em] text-white/90 transition-colors hover:border-white hover:text-white"
        >
          Close <span aria-hidden="true">✕</span>
        </button>
      </div>

      <div
        className="relative shrink-0 overflow-hidden bg-black"
        style={{ width: stageWidth, aspectRatio: `${width} / ${height}` }}
        onClick={stop}
      >
        {children}
      </div>

      {footer && (
        <div className="max-w-[94vw]" style={{ width: stageWidth }} onClick={stop}>
          {footer}
        </div>
      )}
    </div>,
    document.body,
  );
}

/** Small, low-profile trigger for the top-right of a photo frame. */
export function ExpandButton({ onClick, label = "Expand photo" }) {
  return (
    <button
      type="button"
      aria-label={label}
      // Never let a press on this button start a slider drag underneath it.
      onPointerDown={(e) => e.stopPropagation()}
      onClick={(e) => {
        e.stopPropagation();
        onClick();
      }}
      className="absolute right-2 top-2 z-20 inline-flex h-7 items-center gap-1 bg-black/50 px-2 font-label text-[10px] uppercase tracking-[0.16em] text-white/85 backdrop-blur-sm transition-colors hover:bg-black/70 hover:text-white md:right-3 md:top-3"
    >
      Expand <span aria-hidden="true" className="text-xs leading-none">⤢</span>
    </button>
  );
}
