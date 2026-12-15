import { useState } from "react";

/**
 * Two pixel-aligned images in one locked-ratio box; a toggle crossfades the
 * top layer (e.g. constellation lines) on and off without any layout shift.
 */
export default function ImageToggle({ base, overlay, width, height, onLabel, offLabel, onToggle, frameClassName = "" }) {
  const [on, setOn] = useState(true);

  return (
    <div>
      <div className={`bg-charcoal p-2 md:p-3 ${frameClassName}`}>
        <div className="relative w-full overflow-hidden bg-black" style={{ aspectRatio: `${width} / ${height}` }}>
          <img
            src={base.src}
            alt={on ? "" : base.alt}
            aria-hidden={on}
            width={width}
            height={height}
            loading="lazy"
            className="absolute inset-0 h-full w-full object-cover"
          />
          <img
            src={overlay.src}
            alt={on ? overlay.alt : ""}
            aria-hidden={!on}
            width={width}
            height={height}
            loading="lazy"
            className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-700 ${on ? "opacity-100" : "opacity-0"}`}
          />
        </div>
      </div>
      <div className="mt-4 flex justify-end">
        <button
          type="button"
          aria-pressed={on}
          onClick={() => {
            setOn((v) => !v);
            onToggle?.(!on);
          }}
          className="inline-flex items-center gap-3 font-label text-xs uppercase tracking-[0.2em] text-charcoal"
        >
          <span
            className={`relative h-4 w-8 rounded-full border border-charcoal/60 transition-colors ${on ? "bg-charcoal" : "bg-transparent"}`}
            aria-hidden="true"
          >
            <span
              className={`absolute top-1/2 h-2.5 w-2.5 -translate-y-1/2 rounded-full transition-all ${
                on ? "left-[1.1rem] bg-snowfall" : "left-0.5 bg-charcoal"
              }`}
            />
          </span>
          {on ? onLabel : offLabel}
        </button>
      </div>
    </div>
  );
}
