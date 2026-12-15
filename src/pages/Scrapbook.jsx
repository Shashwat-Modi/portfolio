import { Link } from "react-router-dom";
import { scrapbookCategories as categories, scrapbookEntries, scrapbookIntro } from "../data/scrapbook";
import { card as geminidsCard } from "../data/scrapbook/geminids-2026.story";
import { KeepGreek, MarginNote } from "../components/scrapbook/Scribbles";

const labelClass = "font-label text-xs font-light uppercase tracking-[0.2em] text-charcoal";

function FeaturedEntry({ entry }) {
  return (
    <article className="grid items-center gap-10 md:grid-cols-[minmax(0,26rem)_1fr] md:gap-16">
      <Link to={entry.route} className="group relative mx-auto block w-full max-w-sm md:max-w-none" aria-label={entry.title}>
        {/* Single strip of washi tape on the top-left corner */}
        <div className="tape-tl paper-shadow -rotate-[1.5deg] bg-charcoal p-3 transition-[rotate] duration-500 group-hover:rotate-0 md:p-4">
          <img
            src={entry.cover.src}
            alt={entry.cover.alt}
            width={entry.cover.width}
            height={entry.cover.height}
            className="block h-auto w-full"
          />
        </div>
        {entry.slug === "geminids-2026" && (
          <MarginNote arrow="down-left" className="absolute -right-2 -top-12 md:-right-16">
            {geminidsCard.scribble}
          </MarginNote>
        )}
      </Link>

      <div className="select-text selection:bg-charcoal selection:text-snowfall">
        <span className="font-oldstyle-nums font-serif text-base font-bold text-dark-night/70">№ {entry.number}</span>
        <h2 className="mt-4 font-serif text-2xl text-dark-night sm:text-3xl md:text-4xl">{entry.title}</h2>
        <p className={`mt-4 font-oldstyle-nums ${labelClass}`}>
<KeepGreek>{`${entry.category} · ${entry.place} · ${entry.date}`}</KeepGreek>
        </p>
        <p className="mt-6 max-w-md text-base leading-relaxed text-dark-night md:text-lg">{entry.teaser}</p>
        <Link
          to={entry.route}
          className="mt-8 inline-block border-b border-dark-night/30 pb-0.5 font-serif text-base italic text-dark-night transition-colors duration-200 hover:border-dark-night"
        >
          Step inside →
        </Link>
      </div>
    </article>
  );
}

function IndexRow({ entry }) {
  return (
    <li>
      <Link
        to={entry.route}
        className="grid grid-cols-[3rem_1fr] items-baseline gap-x-4 gap-y-1 border-b border-temple-grey py-5 transition-colors duration-200 hover:bg-frozen-dew/30 md:grid-cols-[4rem_1fr_10rem_8rem]"
      >
        <span className="font-oldstyle-nums font-serif text-base font-bold text-dark-night/70">{entry.number}</span>
        <span className="font-serif text-lg text-dark-night">{entry.title}</span>
        <span className={`col-start-2 md:col-start-auto ${labelClass}`}>
          <KeepGreek>{entry.category}</KeepGreek>
        </span>
        <span className={`col-start-2 font-oldstyle-nums md:col-start-auto md:text-right ${labelClass}`}>{entry.date}</span>
      </Link>
    </li>
  );
}

export default function Scrapbook() {
  const [featured] = scrapbookEntries;
  const filled = new Set(scrapbookEntries.map((e) => e.category));

  return (
    <section className="mx-auto max-w-6xl overflow-x-clip px-6 py-20 md:px-10 md:py-32">
      <h1 className="font-serif text-3xl text-dark-night sm:text-4xl md:text-5xl">{scrapbookIntro.heading}</h1>
      <p className="mt-6 max-w-2xl font-serif text-lg italic leading-relaxed text-dark-night/80">{scrapbookIntro.message}</p>

      <ul className="mt-8 flex flex-wrap gap-x-5 gap-y-2" aria-label="Categories">
        {categories.map((c) => (
          <li key={c} className={`${labelClass} ${filled.has(c) ? "text-charcoal" : "opacity-45"}`}>
            <KeepGreek>{c}</KeepGreek>
          </li>
        ))}
      </ul>

      <div className="mt-16 border-t border-temple-grey pt-16 md:mt-20 md:pt-20">
        {featured && <FeaturedEntry entry={featured} />}
      </div>

      <div className="mt-24 md:mt-32">
        <p className={labelClass}>Index</p>
        <ol className="mt-4 border-t border-temple-grey">
          {scrapbookEntries.map((e) => (
            <IndexRow key={e.slug} entry={e} />
          ))}
        </ol>
        <p className="mt-6 font-serif text-base italic text-dark-night/60">More pages are still drying.</p>
      </div>
    </section>
  );
}
