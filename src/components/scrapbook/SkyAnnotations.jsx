import { useState } from "react";
import { KeepGreek } from "./Scribbles";

const labelClass = "font-label text-xs font-light uppercase tracking-[0.2em] text-charcoal";

/**
 * Photo with faint highlight rings at catalogue/measured positions, plus a
 * vertical "distance ladder". Rings are positioned by x_norm / y_norm so they
 * stay locked to the image at any width. Hover (mouse), tap or focus a stop to
 * light up its ring and label. Stops without coordinates (e.g. meteors, which
 * are atmospheric) are ladder-only.
 */
export default function SkyAnnotations({
  image,
  width,
  height,
  stops,
  frameClassName = "",
  action,
  active: activeProp,
  onActiveChange,
}) {
  // Controlled when `active`/`onActiveChange` are passed (so an expanded copy
  // can share the selection), otherwise self-managed.
  const [activeState, setActiveState] = useState(null);
  const controlled = onActiveChange !== undefined;
  const active = controlled ? activeProp : activeState;
  const setActive = controlled ? onActiveChange : setActiveState;
  const activeStop = stops.find((s) => s.key === active);

  return (
    <div className="grid gap-8 md:grid-cols-[1fr_15rem] md:gap-10">
      <div className={`bg-charcoal p-2 md:p-3 ${frameClassName}`}>
        <div className="relative w-full overflow-hidden bg-black" style={{ aspectRatio: `${width} / ${height}` }}>
          <SkyStage image={image} width={width} height={height} stops={stops} active={active} />
          {action}
        </div>
      </div>

      <ol className="relative flex flex-col justify-center border-l border-temple-grey pl-6" onMouseLeave={() => setActive(null)}>
        {stops.map((s) => {
          const on = s.key === active;
          return (
            <li key={s.key} className="relative">
              <span
                className={`absolute -left-[1.6rem] top-[1.05rem] h-2 w-2 rounded-full transition-colors duration-200 ${
                  on ? "bg-charcoal" : "bg-temple-grey"
                }`}
                aria-hidden="true"
              />
              <button
                type="button"
                aria-pressed={on}
                onPointerEnter={(e) => e.pointerType === "mouse" && setActive(s.key)}
                onFocus={() => setActive(s.key)}
                onClick={() => setActive(on ? null : s.key)}
                className="w-full py-2 text-left"
              >
                <span className={`block font-oldstyle-nums ${labelClass} ${on ? "opacity-100" : "opacity-70"}`}><KeepGreek>{s.distance}</KeepGreek></span>
                <span className={`block font-serif text-base transition-colors ${on ? "text-charcoal" : "text-dark-night"}`}>
                  {s.name}
                </span>
                {/* Space is reserved so hovering never shifts the ladder under the cursor. */}
                <span
                  className={`block font-serif text-sm italic text-dark-night/80 transition-opacity duration-200 ${
                    on ? "opacity-100" : "opacity-0"
                  }`}
                >
                  {s.phrase}
                </span>
              </button>
            </li>
          );
        })}
        <li className="sr-only" aria-live="polite">
          {activeStop ? `${activeStop.name}, ${activeStop.distance}: ${activeStop.phrase}` : ""}
        </li>
      </ol>
    </div>
  );
}

/**
 * Just the photo + rings, filling its parent (which must carry the aspect
 * ratio). Used inline and inside the full-screen stage.
 */
export function SkyStage({ image, width, height, stops, active }) {
  return (
    <>
      <img
        src={image.src}
        alt={image.alt}
        width={width}
        height={height}
        loading="lazy"
        className="absolute inset-0 h-full w-full object-cover"
      />
      {stops
        .filter((s) => s.x != null)
        .map((s) => {
          const on = s.key === active;
          const flip = s.x > 0.7; // keep labels inside the frame near the right edge
          return (
            <div
              key={s.key}
              className="pointer-events-none absolute"
              style={{ left: `${s.x * 100}%`, top: `${s.y * 100}%` }}
            >
              <span
                className={`absolute block -translate-x-1/2 -translate-y-1/2 rounded-full border transition-all duration-300 ${
                  on
                    ? "h-9 w-9 border-frozen-dew opacity-100 md:h-12 md:w-12"
                    : `h-6 w-6 border-white md:h-8 md:w-8 ${active ? "opacity-10" : "opacity-30"}`
                }`}
              />
              <span
                className={`absolute top-0 -translate-y-1/2 whitespace-nowrap bg-black/55 px-2 py-0.5 font-label text-[10px] uppercase tracking-[0.15em] text-white transition-opacity duration-300 md:text-[11px] ${
                  flip ? "right-6 md:right-8" : "left-6 md:left-8"
                } ${on ? "opacity-100" : "opacity-0"}`}
              >
                <KeepGreek>{s.name}</KeepGreek>
              </span>
            </div>
          );
        })}
    </>
  );
}

/** Single-row, horizontally scrollable stop pills for the full-screen view. */
export function SkyStopPills({ stops, active, onActiveChange }) {
  return (
    <div className="-mx-3 overflow-x-auto px-3 [scrollbar-width:none]" style={{ touchAction: "pan-x" }}>
      <div className="flex w-max gap-1.5 py-1" role="group" aria-label="Distance stops">
        {stops.map((s) => {
          const on = s.key === active;
          return (
            <button
              key={s.key}
              type="button"
              aria-pressed={on}
              onClick={() => onActiveChange(on ? null : s.key)}
              className={`shrink-0 whitespace-nowrap border px-3 py-1.5 text-left transition-colors ${
                on ? "border-white bg-white text-black" : "border-white/30 text-white/85 hover:border-white/70"
              }`}
            >
              <span className="block font-oldstyle-nums font-label text-[10px] uppercase tracking-[0.14em] opacity-80">
                <KeepGreek>{s.distance}</KeepGreek>
              </span>
              <span className="block font-serif text-sm leading-tight">{s.name}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
