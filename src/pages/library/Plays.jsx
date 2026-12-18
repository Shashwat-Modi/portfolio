import { useState } from "react";
import { Link, useParams } from "react-router-dom";
import ReactMarkdown from "react-markdown";
import { PLAYS, getPlay } from "../../data/library/plays";

const backClass =
  "inline-block border-b border-dark-night/30 pb-0.5 font-serif text-base italic text-dark-night transition-colors duration-200 hover:border-dark-night";
const keyClass = "font-label text-[0.6rem] uppercase tracking-[0.22em] text-dark-night/55";

/**
 * A cardstock programme. With an advertisement photo it's pasted in above the title;
 * without one it's the folded programme: title on the cover half, credits (or an open slot) inside.
 */
export function Playbill({ play, className = "" }) {
  if (play.photo) {
    return (
      <div className={`playbill playbill-flat flex aspect-[3/2] flex-col p-[5%] pb-0 ${className}`}>
        <img src={play.photo} alt="" loading="lazy" decoding="async" className="min-h-0 w-full flex-1 rounded-[2px] object-cover shadow-[0_1px_2px_rgb(60_42_26/0.25)]" />
        <div className="flex items-baseline justify-center gap-2 py-[4%] text-center">
          <span className="font-['Cormorant_Garamond',serif] text-[clamp(0.9rem,3.4vw,1.05rem)] font-semibold leading-none text-charcoal">{play.title}</span>
        </div>
      </div>
    );
  }
  return (
    <div className={`playbill grid aspect-[3/2] grid-cols-[minmax(0,1fr)_minmax(0,1fr)] ${className}`}>
      <div className="flex flex-col items-center justify-center px-3 text-center">
        <span className="font-label text-[0.5rem] uppercase tracking-[0.3em] text-dark-night/55">Programme</span>
        <span className="mt-2 h-px w-8 bg-dark-night/25" aria-hidden="true" />
        <span className="mt-2 font-['Cormorant_Garamond',serif] text-[clamp(0.95rem,3.6vw,1.125rem)] font-semibold leading-tight text-charcoal">{play.title}</span>
      </div>
      {play.writer ? (
        <div className="flex flex-col items-center justify-center gap-0.5 px-2 text-center font-serif text-[0.68rem] leading-snug text-dark-night/75 sm:text-[0.72rem]">
          <span className="italic">by {play.writer}</span>
          {play.cast?.length > 0 && <span>with {play.cast.join(", ")}</span>}
        </div>
      ) : (
        <div className="empty-slot m-2 grid place-items-center rounded-[2px] px-1.5 text-center font-serif text-[0.68rem] italic leading-snug text-dark-night/60 sm:m-2.5 sm:px-2 sm:text-[0.72rem]">
          Curtain notes to come
        </div>
      )}
    </div>
  );
}

export function PlaysIndex() {
  return (
    <section className="mx-auto max-w-5xl px-6 py-16 md:px-10 md:py-20">
      <Link to="/library" className={backClass}>
        ← Back to the library
      </Link>
      <h1 className="mt-8 font-['Cormorant_Garamond',serif] text-4xl font-semibold text-dark-night md:text-5xl">Plays</h1>
      <p className="mt-2 font-serif text-base italic text-dark-night/70">Programmes kept from the theatre.</p>
      <ul className="mt-10 grid max-w-2xl list-none gap-8 p-0 sm:grid-cols-2">
        {PLAYS.map((p, i) => (
          <li key={p.slug}>
            <Link to={`/library/plays/${p.slug}`} className="block transition-transform duration-300 hover:-translate-y-1" aria-label={p.title}>
              <Playbill play={p} className={i % 2 ? "rotate-[1.2deg]" : "-rotate-[1deg]"} />
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}

/** Optional photo at /images/plays/{slug}.jpg|.webp|.png; renders nothing if none exists. */
function PlayPhoto({ play }) {
  const exts = ["jpg", "webp", "png"];
  const [i, setI] = useState(0);
  const [ok, setOk] = useState(false);
  if (i >= exts.length) return null;
  return (
    <figure className={`m-0 ${ok ? "mt-8" : "h-0 overflow-hidden"}`}>
      <img
        key={i}
        src={`/images/plays/${play.slug}.${exts[i]}`}
        alt={`Advertisement for ${play.title}`}
        onLoad={() => setOk(true)}
        onError={() => {
          setOk(false);
          setI(i + 1);
        }}
        className="w-full rounded-[4px] object-cover shadow-[0_14px_24px_-14px_rgb(84_62_40/0.55)]"
      />
    </figure>
  );
}

const proseClass = "max-w-[65ch] font-serif text-[1.05rem] leading-[1.75] text-charcoal [&_p]:m-0 [&_p+p]:mt-5";

export function PlayDetail() {
  const { slug } = useParams();
  const play = getPlay(slug);

  if (!play) {
    return (
      <section className="mx-auto max-w-3xl px-6 py-16 md:px-10 md:py-20">
        <Link to="/library/plays" className={backClass}>
          ← All plays
        </Link>
        <p className="mt-10 font-serif text-lg italic text-dark-night/70">No programme filed under “{slug}”.</p>
      </section>
    );
  }

  const credits = [
    play.writer && ["Written by", play.writer],
    play.director && ["Directed by", play.director],
    play.cast?.length && [play.cast.length > 1 ? "Cast" : "Starring", play.cast.join(", ")],
  ].filter(Boolean);

  return (
    <section className="mx-auto max-w-3xl px-6 py-16 md:px-10 md:py-20">
      <Link to="/library/plays" className={backClass}>
        ← All plays
      </Link>

      <header className="catalog-card mt-10 px-6 py-7 sm:px-10">
        <p className={keyClass}>Programme</p>
        <h1 className="mt-3 font-['Cormorant_Garamond',serif] text-4xl font-semibold leading-tight text-charcoal sm:text-5xl">{play.title}</h1>
        {credits.length > 0 && (
          <dl className="mt-5 grid gap-x-8 gap-y-2 sm:grid-cols-3">
            {credits.map(([k, v]) => (
              <div key={k}>
                <dt className={keyClass}>{k}</dt>
                <dd className="m-0 mt-0.5 font-serif text-base text-charcoal">{v}</dd>
              </div>
            ))}
          </dl>
        )}
      </header>

      <PlayPhoto play={play} />

      {play.review ? (
        <article className={`mt-10 ${proseClass}`}>
          <ReactMarkdown>{play.review}</ReactMarkdown>
        </article>
      ) : (
        <p className="mt-10 max-w-[65ch] font-serif text-base italic text-dark-night/60">Curtain notes still being written…</p>
      )}
    </section>
  );
}
