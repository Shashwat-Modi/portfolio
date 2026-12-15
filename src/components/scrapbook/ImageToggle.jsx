import { useState } from "react";

/**
 * Two pixel-aligned images in one locked-ratio box; a toggle crossfades the
 * top layer (e.g. constellation lines) on and off without any layout shift.
 * Controlled when `on`/`onChange` are passed, otherwise self-managed.
 */
export default function ImageToggle({
  base,
  overlay,
  width,
  height,
  onLabel,
  offLabel,
  onToggle,
  frameClassName = "",
  action,
  on: onProp,
  onChange,
}) {
  const [onState, setOnState] = useState(true);
  const controlled = onChange !== undefined;
  const on = controlled ? onProp : onState;
  const setOn = (v) => {
    if (controlled) onChange(v);
    else setOnState(v);
    onToggle?.(v);
  };

  return (
    <div>
      <div className={`bg-charcoal p-2 md:p-3 ${frameClassName}`}>
        <div className="relative w-full overflow-hidden bg-black" style={{ aspectRatio: `${width} / ${height}` }}>
          <ToggleStage base={base} overlay={overlay} width={width} height={height} on={on} />
          {action}
        </div>
      </div>
      <div className="mt-4 flex justify-end">
        <LinesSwitch on={on} onClick={() => setOn(!on)} label={on ? onLabel : offLabel} />
      </div>
    </div>
  );
}

/** The two stacked images, filling a parent that carries the aspect ratio. */
export function ToggleStage({ base, overlay, width, height, on, pinchZoom = false }) {
  return (
    <div className="absolute inset-0" style={pinchZoom ? { touchAction: "pinch-zoom" } : undefined}>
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
  );
}

/** Small on/off switch. `tone="dark"` styles it for the black full-screen bar. */
export function LinesSwitch({ on, onClick, label, tone = "light" }) {
  const dark = tone === "dark";
  return (
    <button
      type="button"
      aria-pressed={on}
      onClick={onClick}
      className={`inline-flex items-center gap-3 font-label text-xs uppercase tracking-[0.2em] ${dark ? "text-white/90" : "text-charcoal"}`}
    >
      <span
        className={`relative h-4 w-8 rounded-full border transition-colors ${
          dark ? `border-white/60 ${on ? "bg-white" : "bg-transparent"}` : `border-charcoal/60 ${on ? "bg-charcoal" : "bg-transparent"}`
        }`}
        aria-hidden="true"
      >
        <span
          className={`absolute top-1/2 h-2.5 w-2.5 -translate-y-1/2 rounded-full transition-all ${
            on ? `left-[1.1rem] ${dark ? "bg-black" : "bg-snowfall"}` : `left-0.5 ${dark ? "bg-white" : "bg-charcoal"}`
          }`}
        />
      </span>
      {label}
    </button>
  );
}
