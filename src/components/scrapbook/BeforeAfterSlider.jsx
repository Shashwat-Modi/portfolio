import { useCallback, useRef, useState } from "react";

/**
 * Pixel-locked before/after comparison. Both images share one aspect-ratio
 * box, so swapping pairs never shifts layout. Drag (mouse or touch) anywhere on
 * the image, or focus the handle and use the arrow keys. `touch-action: pan-y`
 * keeps vertical page scrolling working on phones.
 */
export default function BeforeAfterSlider({ before, after, width, height, beforeLabel, afterLabel, onFirstUse, action }) {
  const [pos, setPos] = useState(50);
  const boxRef = useRef(null);
  const dragging = useRef(false);
  const used = useRef(false);

  const markUsed = useCallback(() => {
    if (!used.current) {
      used.current = true;
      onFirstUse?.();
    }
  }, [onFirstUse]);

  const moveTo = useCallback(
    (clientX) => {
      const r = boxRef.current.getBoundingClientRect();
      setPos(Math.min(100, Math.max(0, ((clientX - r.left) / r.width) * 100)));
      markUsed();
    },
    [markUsed],
  );

  return (
    <div
      ref={boxRef}
      className="relative w-full cursor-ew-resize select-none overflow-hidden bg-black"
      style={{ aspectRatio: `${width} / ${height}`, touchAction: "pan-y" }}
      onPointerDown={(e) => {
        dragging.current = true;
        e.currentTarget.setPointerCapture(e.pointerId);
        moveTo(e.clientX);
      }}
      onPointerMove={(e) => dragging.current && moveTo(e.clientX)}
      onPointerUp={() => (dragging.current = false)}
      onPointerCancel={() => (dragging.current = false)}
    >
      <img
        src={before.src}
        alt={before.alt}
        width={width}
        height={height}
        draggable={false}
        className="absolute inset-0 h-full w-full object-cover"
      />
      <img
        src={after.src}
        alt={after.alt}
        width={width}
        height={height}
        draggable={false}
        className="absolute inset-0 h-full w-full object-cover"
        style={{ clipPath: `inset(0 0 0 ${pos}%)` }}
      />

      <span className="pointer-events-none absolute left-3 top-3 bg-black/55 px-2 py-1 font-label text-[10px] uppercase tracking-[0.18em] text-white/85 md:text-[11px]">
        {beforeLabel}
      </span>
      {/* With an action button in the top-right, the label tucks in beneath it. */}
      <span className={`pointer-events-none absolute right-3 ${action ? "top-11 md:top-12" : "top-3"} bg-black/55 px-2 py-1 font-label text-[10px] uppercase tracking-[0.18em] text-white/85 md:text-[11px]`}>
        {afterLabel}
      </span>
      {action}

      {/* Divider + handle */}
      <div className="pointer-events-none absolute inset-y-0 w-px bg-white/80" style={{ left: `${pos}%` }} />
      <input
        type="range"
        min={0}
        max={100}
        step={1}
        value={Math.round(pos)}
        onChange={(e) => {
          setPos(Number(e.target.value));
          markUsed();
        }}
        aria-label={`Compare ${beforeLabel} with ${afterLabel}`}
        className="peer absolute inset-0 h-full w-full cursor-ew-resize opacity-0"
        style={{ pointerEvents: "none" }}
      />
      <div
        className="pointer-events-none absolute top-1/2 flex h-10 w-10 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border border-white/80 bg-black/40 text-white backdrop-blur-sm peer-focus-visible:ring-2 peer-focus-visible:ring-frozen-dew"
        style={{ left: `${pos}%` }}
        aria-hidden="true"
      >
        <svg viewBox="0 0 20 12" className="h-3 w-5" fill="none" stroke="currentColor" strokeWidth="1.5">
          <path d="M6 1L1 6l5 5M14 1l5 5-5 5" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </div>
    </div>
  );
}
