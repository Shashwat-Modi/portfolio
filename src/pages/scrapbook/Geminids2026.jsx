import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import posthog from "posthog-js";
import facts from "../../data/scrapbook/geminids-2026.json";
import { story } from "../../data/scrapbook/geminids-2026.story";
import InfoTip from "../../components/InfoTip";
import BeforeAfterSlider from "../../components/scrapbook/BeforeAfterSlider";
import SkyAnnotations from "../../components/scrapbook/SkyAnnotations";
import ImageToggle from "../../components/scrapbook/ImageToggle";
import { KeepGreek, MarginNote } from "../../components/scrapbook/Scribbles";

const labelClass = "font-label text-xs font-light uppercase tracking-[0.2em] text-charcoal";
const linkClass =
  "border-b border-dark-night/30 pb-0.5 text-dark-night transition-colors duration-200 hover:border-dark-night";

const media = Object.fromEntries(facts.media.map((m) => [m.id, { src: m.file, alt: m.alt, width: m.width, height: m.height }]));
const GRID_W = media.deep_sky_clean.width; // 2000 — every shared-grid image
const GRID_H = media.deep_sky_clean.height; // 1479

// The exact pixel-locked pairs defined in entry_facts (pairs_with).
const PAIRS = {
  32: { before: media.before_frame32_raw, after: media.meteor32_only },
  120: { before: media.before_frame120_raw, after: media.meteor120_only },
};

const objectsByName = Object.fromEntries(facts.objects_in_frame.map((o) => [o.name, o]));
const ladderStops = story.timeTravel.stops.map((s) => {
  const o = objectsByName[s.object];
  return { ...s, key: s.object, x: o?.x_norm ?? null, y: o?.y_norm ?? null };
});

// Natural, slightly-off pinned angles for the two index cards.
const CARD_TILT = ["-rotate-[1.2deg]", "rotate-[1deg]"];

function SectionHeading({ num, children }) {
  return (
    <div className="flex items-baseline gap-5">
      <span className="font-oldstyle-nums font-serif text-base font-bold text-dark-night/70">{num}</span>
      <h2 className="font-serif text-2xl text-charcoal sm:text-3xl">{children}</h2>
    </div>
  );
}

export default function Geminids2026() {
  const [meteor, setMeteor] = useState("32");
  const pair = PAIRS[meteor];

  // Warm the cache for the other pair so switching is instant.
  useEffect(() => {
    Object.values(PAIRS).forEach(({ before, after }) => {
      [before, after].forEach(({ src }) => {
        const img = new Image();
        img.src = src;
      });
    });
  }, []);

  const selectMeteor = (id, source) => {
    if (id === meteor) return;
    setMeteor(id);
    posthog.capture("scrapbook_meteor_switched", { entry: "geminids-2026", meteor: id, source });
  };

  return (
    <article className="mx-auto max-w-6xl overflow-x-clip px-6 py-20 md:px-10 md:py-28">
      {/* Hero */}
      <div className="relative">
        <Link to="/scrapbook" className={`font-label text-xs uppercase tracking-[0.2em] ${linkClass}`}>
          ← Scrapbook
        </Link>
        <p className="mt-10 font-oldstyle-nums font-serif text-base font-bold text-dark-night/70">№ 01 · Night Sky</p>
        <h1 className="mt-3 max-w-3xl font-serif text-3xl text-dark-night sm:text-4xl md:text-5xl">{story.title}</h1>
        <p className="mt-5 max-w-3xl font-oldstyle-nums font-serif text-sm uppercase leading-relaxed tracking-[0.2em] text-charcoal">
          {story.meta}
        </p>
        <span
          className="rubber-stamp absolute right-1 top-0 hidden -rotate-[7deg] sm:inline-block lg:right-8"
          aria-hidden="true"
        >
          {story.scribbles.stamp}
        </span>
      </div>

      {/* Section 1 — Before / After */}
      <section className="mt-12" aria-label="Before and after comparison">
        <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
          <div id="meteor-tabs" className="flex scroll-mt-36 flex-wrap gap-2" role="tablist" aria-label="Choose a meteor">
            {story.plotTwist.cards.map((c) => (
              <button
                key={c.id}
                type="button"
                role="tab"
                aria-selected={meteor === c.id}
                onClick={() => selectMeteor(c.id, "tab")}
                className={`border px-4 py-1.5 font-label text-xs uppercase tracking-[0.18em] transition-colors duration-200 ${
                  meteor === c.id
                    ? "border-charcoal bg-charcoal text-snowfall"
                    : "border-dark-night/30 text-dark-night hover:border-dark-night"
                }`}
              >
                <span className="font-oldstyle-nums">{c.time}</span> · {c.label}
              </button>
            ))}
          </div>
          <MarginNote arrow="down-right" className="mr-6 translate-y-3">
            {story.scribbles.drag}
          </MarginNote>
        </div>

        {/* Mat is taped down; the canvas itself stays at 0° for precise dragging. */}
        <div className="tape-tl tape-tr paper-shadow bg-charcoal p-2 md:p-3">
          <BeforeAfterSlider
            before={pair.before}
            after={pair.after}
            width={GRID_W}
            height={GRID_H}
            beforeLabel={story.slider.beforeLabel}
            afterLabel={story.slider.afterLabel}
            onFirstUse={() => posthog.capture("scrapbook_slider_used", { entry: "geminids-2026" })}
          />
        </div>

        {/* Authenticity — a field-note slip taped in slightly off-axis */}
        <aside className="tape-top paper-shadow relative mt-12 max-w-2xl bg-[#faf6ee] px-6 pb-6 pt-8 select-text selection:bg-charcoal selection:text-snowfall md:ml-14 md:-rotate-[0.8deg] md:px-8">
          <p className={labelClass}>
            {story.authenticity.heading}
            <InfoTip label="Processing provenance">
              {story.authenticity.provenance.map((line) => (
                <span key={line} className="mb-2 block last:mb-0">
                  {line}
                </span>
              ))}
            </InfoTip>
          </p>
          <p className="mt-3 text-base leading-relaxed text-charcoal">{story.authenticity.body.join(" ")}</p>
        </aside>
      </section>

      {/* The Plot Twist — two pinned index cards */}
      <section className="mt-20 md:mt-24">
        <SectionHeading num="I">{story.plotTwist.heading}</SectionHeading>
        <div className="mt-12 grid gap-10 md:grid-cols-2 md:gap-12">
          {story.plotTwist.cards.map((c, i) => {
            const on = meteor === c.id;
            return (
              <div key={c.id} className="relative">
                {c.id === "32" && (
                  <MarginNote arrow="down-left" className="absolute -top-11 right-4 z-10">
                    {story.scribbles.notGeminid}
                  </MarginNote>
                )}
                <button
                  type="button"
                  aria-pressed={on}
                  onClick={() => {
                    selectMeteor(c.id, "card");
                    document.getElementById("meteor-tabs")?.scrollIntoView({ behavior: "smooth", block: "start" });
                  }}
                  className={`index-card tape-top flex h-full w-full flex-col text-left transition-[rotate,box-shadow,opacity] duration-300 hover:rotate-0 ${CARD_TILT[i]} ${
                    on ? "paper-shadow opacity-100" : "opacity-85 shadow-sm shadow-dark-night/10 hover:opacity-100"
                  }`}
                >
                  {/* Header zone: its own red rule, no margins to push the body off-grid */}
                  <span className="index-card-header flex items-baseline justify-between gap-3 pb-2">
                    <span className="font-oldstyle-nums font-serif text-lg leading-snug text-charcoal">
                      {c.time} · {c.label}
                    </span>
                    {on && <span className="font-label text-[10px] uppercase tracking-[0.18em] text-charcoal/70">On the slider ↑</span>}
                  </span>
                  {/* Body carries its own ruling; flex-1 keeps the lines running to the card's foot */}
                  <span className="ruled block flex-1 pt-1 text-base text-dark-night">{c.line}</span>
                </button>
              </div>
            );
          })}
        </div>
      </section>

      {/* Section 2 — Time travel */}
      <section className="mt-20 md:mt-24">
        <SectionHeading num="II">{story.timeTravel.heading}</SectionHeading>
        <p className="mt-6 max-w-2xl font-serif text-lg italic leading-relaxed text-dark-night">
          {story.timeTravel.intro.join(" ")}
        </p>
        <div className="mt-12">
          <SkyAnnotations
            image={media.deep_sky_clean}
            width={GRID_W}
            height={GRID_H}
            stops={ladderStops}
            frameClassName="tape-top paper-shadow"
          />
        </div>
      </section>

      {/* Section 3 — Full circle, jotted on a graph-paper slip */}
      <section className="mt-20 md:mt-24">
        <SectionHeading num="III">{story.fullCircle.heading}</SectionHeading>
        <div className="graph-paper tape-tl tape-tr paper-shadow mt-12 px-5 py-8 sm:rotate-[0.6deg] md:px-10 md:py-10">
          <dl className="grid grid-cols-2 gap-y-8 border-b border-dashed border-dark-night/30 pb-8 md:grid-cols-4">
            {story.fullCircle.stats.map((s) => (
              <div key={s.caption} className="flex flex-col-reverse items-center gap-1.5 px-2 text-center">
                <dt className={labelClass}>
                  <KeepGreek>{s.caption}</KeepGreek>
                  {s.tip && <InfoTip label={`About the ${s.caption} figure`}>{s.tip}</InfoTip>}
                </dt>
                <dd className="font-oldstyle-nums font-serif text-2xl font-bold text-dark-night md:text-3xl">{s.value}</dd>
              </div>
            ))}
          </dl>
          <p className="mt-8 w-full text-base leading-relaxed text-dark-night md:text-lg">
            {story.fullCircle.paragraph.join(" ")}
          </p>
        </div>
      </section>

      {/* Section 4 — Constellation map + closing */}
      <section className="mt-20 md:mt-24">
        <SectionHeading num="IV">{story.map.heading}</SectionHeading>
        <div className="mt-12">
          <ImageToggle
            base={media.deep_sky_clean}
            overlay={media.constellations_overlay}
            width={GRID_W}
            height={GRID_H}
            onLabel={story.map.toggleOn}
            offLabel={story.map.toggleOff}
            frameClassName="tape-tr paper-shadow"
            onToggle={(on) => posthog.capture("scrapbook_lines_toggled", { entry: "geminids-2026", on })}
          />
        </div>

        <div className="mx-auto mt-20 max-w-2xl text-center">
          <p className="font-serif text-lg italic leading-relaxed text-dark-night md:text-xl">{story.closing.join(" ")}</p>
        </div>
      </section>
    </article>
  );
}
